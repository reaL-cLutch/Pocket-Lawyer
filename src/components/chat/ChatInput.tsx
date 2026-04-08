import { useState, useRef } from "react";
import { Send, FileText, MessageCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatInputProps {
  mode: "document" | "situation";
  onModeChange: (mode: "document" | "situation") => void;
  onSend: (message: string) => void;
  disabled: boolean;
}

export function ChatInput({ mode, onModeChange, onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];
    if (!allowedTypes.includes(file.type)) {
      return;
    }

    if (file.type === "text/plain") {
      const text = await file.text();
      onSend(`Please analyze this document:\n\n${text}`);
    } else {
      // For PDF/DOCX, read as text (basic)
      const text = await file.text();
      onSend(`Please analyze this document (${file.name}):\n\n${text.slice(0, 10000)}`);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      {/* Mode toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => onModeChange("document")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
            mode === "document"
              ? "bg-accent text-accent-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          }`}
        >
          <FileText className="h-3.5 w-3.5" /> Document Analysis
        </button>
        <button
          onClick={() => onModeChange("situation")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
            mode === "situation"
              ? "bg-accent text-accent-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5" /> Situation Advisor
        </button>
      </div>

      {/* Input area */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-end">
        {mode === "document" && (
          <>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.docx,.txt"
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="shrink-0"
            >
              <Upload className="h-4 w-4" />
            </Button>
          </>
        )}
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            mode === "document"
              ? "Paste legal text here or upload a file..."
              : "Describe your legal situation..."
          }
          disabled={disabled}
          rows={2}
          className="resize-none min-h-[44px] max-h-32"
        />
        <Button
          type="submit"
          size="icon"
          disabled={disabled || !input.trim()}
          className="shrink-0 bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
