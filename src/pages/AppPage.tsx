import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { streamChat, type Msg } from "@/lib/streamChat";
import { useToast } from "@/hooks/use-toast";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { ChatInput } from "@/components/chat/ChatInput";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Scale, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Conversation = {
  id: string;
  title: string;
  mode: "document" | "situation";
  updated_at: string;
};

const AppPage = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [mode, setMode] = useState<"document" | "situation">("document");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  // Load conversations
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("conversations")
        .select("id, title, mode, updated_at")
        .order("updated_at", { ascending: false });
      if (data) setConversations(data as Conversation[]);
    };
    load();
  }, [user]);

  // Load messages for active conversation
  useEffect(() => {
    if (!activeConvoId) { setMessages([]); return; }
    const load = async () => {
      const { data } = await supabase
        .from("messages")
        .select("role, content")
        .eq("conversation_id", activeConvoId)
        .order("created_at", { ascending: true });
      if (data) setMessages(data as Msg[]);
    };
    load();
  }, [activeConvoId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createConversation = async (firstMessage: string): Promise<string> => {
    const title = firstMessage.slice(0, 60) + (firstMessage.length > 60 ? "..." : "");
    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: user!.id, title, mode })
      .select("id")
      .single();
    if (error || !data) throw error;
    setConversations((prev) => [{ id: data.id, title, mode, updated_at: new Date().toISOString() }, ...prev]);
    return data.id;
  };

  const handleSend = useCallback(async (input: string) => {
    if (!input.trim() || isStreaming) return;

    let convoId = activeConvoId;
    if (!convoId) {
      try {
        convoId = await createConversation(input);
        setActiveConvoId(convoId);
      } catch {
        toast({ title: "Error", description: "Failed to create conversation", variant: "destructive" });
        return;
      }
    }

    const userMsg: Msg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);

    // Save user message
    await supabase.from("messages").insert({
      conversation_id: convoId,
      role: "user",
      content: input,
    });

    setIsStreaming(true);
    let assistantContent = "";

    const upsertAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
        }
        return [...prev, { role: "assistant", content: assistantContent }];
      });
    };

    try {
      await streamChat({
        messages: [...messages, userMsg],
        mode,
        onDelta: upsertAssistant,
        onDone: async () => {
          setIsStreaming(false);
          // Save assistant message
          if (assistantContent) {
            await supabase.from("messages").insert({
              conversation_id: convoId!,
              role: "assistant",
              content: assistantContent,
            });
          }
        },
        onError: (error) => {
          setIsStreaming(false);
          toast({ title: "Error", description: error, variant: "destructive" });
        },
      });
    } catch {
      setIsStreaming(false);
      toast({ title: "Error", description: "Failed to connect to AI", variant: "destructive" });
    }
  }, [activeConvoId, isStreaming, messages, mode, toast, user]);

  const handleNewChat = () => {
    setActiveConvoId(null);
    setMessages([]);
    setSidebarOpen(false);
  };

  const handleDeleteConvo = async (id: string) => {
    await supabase.from("conversations").delete().eq("id", id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConvoId === id) {
      setActiveConvoId(null);
      setMessages([]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Scale className="h-8 w-8 text-accent animate-pulse" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top bar */}
      <header className="h-14 border-b flex items-center justify-between px-4 bg-card/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Scale className="h-5 w-5 text-accent" />
          <span className="font-bold text-lg">LegalWhisper</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => { signOut(); navigate("/"); }}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? "block" : "hidden"} md:block w-72 border-r bg-sidebar shrink-0 overflow-y-auto`}>
          <ChatSidebar
            conversations={conversations}
            activeId={activeConvoId}
            onSelect={(id) => { setActiveConvoId(id); setSidebarOpen(false); }}
            onNew={handleNewChat}
            onDelete={handleDeleteConvo}
          />
        </div>

        {/* Main chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-3xl mx-auto">
              <ChatMessages messages={messages} isStreaming={isStreaming} />
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Disclaimer */}
          <div className="text-center py-1 text-xs text-muted-foreground border-t bg-card/50">
            ⚖️ LegalWhisper is not a licensed legal advisor. All outputs are for informational purposes only.
          </div>

          {/* Input */}
          <div className="border-t bg-card/80 p-4">
            <div className="max-w-3xl mx-auto">
              <ChatInput
                mode={mode}
                onModeChange={setMode}
                onSend={handleSend}
                disabled={isStreaming}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppPage;
