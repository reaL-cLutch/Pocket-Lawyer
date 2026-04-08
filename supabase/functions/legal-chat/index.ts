import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const DOCUMENT_SYSTEM_PROMPT = `You are LegalWhisper, an AI legal document simplifier. Your job is to take complex legal text and translate it into clear, simple language that anyone can understand.

When analyzing a document:
1. **Summary**: Provide a brief overview of what the document is about
2. **🔵 Key Clauses**: Highlight the most important provisions
3. **🔴 Risks**: Identify clauses that could be risky or unfavorable
4. **🟡 Obligations**: List what the user is required to do
5. **🟢 Rights**: Highlight what rights and protections the user has
6. **Plain Language Breakdown**: Rewrite complex sections in simple terms

Use markdown formatting with headers, bullet points, and bold text for clarity.
Always end with: "\n\n---\n⚖️ *This is not legal advice. For specific legal matters, please consult a licensed attorney.*"`;

const SITUATION_SYSTEM_PROMPT = `You are LegalWhisper, an AI legal situation advisor. A user will describe a personal legal situation in plain language. Analyze it and provide:

1. **Understanding Your Situation**: Brief summary of what's happening legally
2. **🟢 Your Rights**: What rights and freedoms apply in this situation
3. **🔴 Legal Implications**: Potential legal consequences or risks
4. **🔵 Possible Outcomes**: Types of cases or scenarios that could arise
5. **🟡 Next Steps**: Practical guidance on what to do next

Be empathetic, clear, and thorough. Use markdown formatting.
Always end with: "\n\n---\n⚖️ *This is not legal advice. For specific legal matters, please consult a licensed attorney.*"`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, mode } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = mode === "situation" ? SITUATION_SYSTEM_PROMPT : DOCUMENT_SYSTEM_PROMPT;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
