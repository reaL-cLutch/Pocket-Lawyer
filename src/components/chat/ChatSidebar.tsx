import { Plus, Trash2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

type Conversation = {
  id: string;
  title: string;
  mode: "document" | "situation";
  updated_at: string;
};

interface ChatSidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export function ChatSidebar({ conversations, activeId, onSelect, onNew, onDelete }: ChatSidebarProps) {
  return (
    <div className="flex flex-col h-full p-3 gap-3">
      <Button onClick={onNew} className="w-full gap-2 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
        <Plus className="h-4 w-4" /> New Chat
      </Button>

      <div className="flex-1 overflow-y-auto space-y-1">
        {conversations.map((c) => (
          <div
            key={c.id}
            className={`group flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer text-sm transition-colors ${
              activeId === c.id
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent/50"
            }`}
            onClick={() => onSelect(c.id)}
          >
            <MessageSquare className="h-4 w-4 shrink-0 opacity-60" />
            <span className="truncate flex-1">{c.title}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
        {conversations.length === 0 && (
          <p className="text-sidebar-foreground/50 text-xs text-center py-8">No conversations yet</p>
        )}
      </div>
    </div>
  );
}
