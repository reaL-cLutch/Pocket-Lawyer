import ReactMarkdown from "react-markdown";
import { User, Scale, Copy, Check } from "lucide-react";
import { useState } from "react";
import type { Msg } from "@/lib/streamChat";

interface ChatMessagesProps {
  messages: Msg[];
  isStreaming: boolean;
}

export function ChatMessages({ messages, isStreaming }: ChatMessagesProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center space-y-4 animate-fade-in">
        <Scale className="h-12 w-12 text-accent/40" />
        <h2 className="text-xl font-semibold text-muted-foreground">Welcome to LegalWhisper</h2>
        <p className="text-sm text-muted-foreground max-w-md">
          Upload a legal document or describe your situation to get started. Choose your mode below.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {messages.map((msg, i) => (
        <MessageBubble
          key={i}
          msg={msg}
          isLast={i === messages.length - 1}
          isStreaming={isStreaming && i === messages.length - 1 && msg.role === "assistant"}
        />
      ))}
    </div>
  );
}

function MessageBubble({ msg, isLast, isStreaming }: { msg: Msg; isLast: boolean; isStreaming: boolean }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 animate-slide-up ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0 mt-1">
          <Scale className="h-4 w-4 text-accent" />
        </div>
      )}
      <div className={`max-w-[85%] ${isUser ? "bg-primary text-primary-foreground" : "bg-card border"} rounded-lg px-4 py-3`}>
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
            <ReactMarkdown
              components={{
                strong: ({ children }) => {
                  const text = String(children);
                  if (text.includes("🔴") || text.toLowerCase().includes("risk"))
                    return <strong className="text-destructive">{children}</strong>;
                  if (text.includes("🟡") || text.toLowerCase().includes("obligation"))
                    return <strong className="text-warning">{children}</strong>;
                  if (text.includes("🟢") || text.toLowerCase().includes("right"))
                    return <strong className="text-success">{children}</strong>;
                  if (text.includes("🔵") || text.toLowerCase().includes("key clause"))
                    return <strong className="text-info">{children}</strong>;
                  return <strong>{children}</strong>;
                },
              }}
            >
              {msg.content}
            </ReactMarkdown>
            {isStreaming && <span className="inline-block w-2 h-4 bg-accent animate-pulse ml-1" />}
          </div>
        )}
        {!isUser && !isStreaming && (
          <button onClick={handleCopy} className="mt-2 text-muted-foreground hover:text-foreground transition-colors">
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          </button>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
          <User className="h-4 w-4 text-primary" />
        </div>
      )}
    </div>
  );
}
