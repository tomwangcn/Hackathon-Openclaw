// LLM Provider Abstraction
// Priority: OpenClaw WebSocket → FLock Direct → OpenAI (fallback)
import WebSocket from "ws";

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ProviderConfig {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

async function chatCompletionWS(messages: Message[]): Promise<string> {
  const url = process.env.OPENCLAW_WS_URL || "ws://154.48.239.17:8080/";
  console.log(`[llm] Using provider: openclaw-ws`);
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);

    ws.on("open", () => {
      ws.send(JSON.stringify({ type: "chat", messages }));
    });

    ws.on("message", (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === "reply") {
          const text = msg.data?.result?.payloads?.[0]?.text || "";
          ws.close();
          resolve(text);
        }
      } catch {
        // ignore parse errors, wait for next message
      }
    });

    ws.on("error", (err) => reject(err));
    ws.on("close", () => reject(new Error("WebSocket closed before reply")));
  });
}

function getProviderConfig(): ProviderConfig {
  // 1. FLock API direct (fallback)
  if (process.env.FLOCK_API_KEY) {
    return {
      name: "flock",
      baseUrl: process.env.FLOCK_API_URL || "https://api.flock.io",
      apiKey: process.env.FLOCK_API_KEY,
      model: "gemini-3-flash-preview",
    };
  }

  // 2. OpenAI (last resort)
  return {
    name: "openai",
    baseUrl: "https://api.openai.com",
    apiKey: process.env.OPENAI_API_KEY || "",
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  };
}

export async function chatCompletion(
  messages: Message[],
  _options?: { temperature?: number; maxTokens?: number; jsonMode?: boolean }
): Promise<string> {
  // Always use OpenClaw WebSocket as primary provider
  return chatCompletionWS(messages);
}

export async function streamCompletion(
  messages: Message[],
  onChunk: (chunk: string) => void,
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const provider = getProviderConfig();
  console.log(`[llm] Streaming via provider: ${provider.name}`);

  const response = await fetch(`${provider.baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({
      model: provider.model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`${provider.name} stream error: ${response.status}`);
  }

  let full = "";
  const reader = response.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const text = decoder.decode(value, { stream: true });
    for (const line of text.split("\n")) {
      if (line.startsWith("data: ") && line !== "data: [DONE]") {
        try {
          const json = JSON.parse(line.slice(6));
          const delta = json.choices?.[0]?.delta?.content || "";
          if (delta) {
            full += delta;
            onChunk(delta);
          }
        } catch {
          // Skip malformed SSE lines
        }
      }
    }
  }

  return full;
}
