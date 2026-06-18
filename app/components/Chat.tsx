"use client";

import React, { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const normalizeMessage = (item: any): Message => {
    const content =
      typeof item === "string"
        ? item
        : typeof item.generated_text === "string"
        ? item.generated_text
        : typeof item.content === "string"
        ? item.content
        : typeof item.text === "string"
        ? item.text
        : typeof item.output === "string"
        ? item.output
        : typeof item.message === "string"
        ? item.message
        : item?.message?.content && typeof item.message.content === "string"
        ? item.message.content
        : typeof item.response === "string"
        ? item.response
        : JSON.stringify(item);

    return {
      role: item?.role === "user" ? "user" : "assistant",
      content,
    };
  };

  const extractMessagesFromResponse = async (res: Response) => {
    try {
      const data = await res.json();
      if (typeof data === "string") return [{ role: "assistant", content: data }];
      if (Array.isArray(data)) return data.map(normalizeMessage);
      if (data.messages && Array.isArray(data.messages)) return data.messages.map(normalizeMessage);
      if (data.choices && Array.isArray(data.choices)) {
        const choice = data.choices[0];
        if (choice?.message) return [normalizeMessage({ role: "assistant", ...choice.message })];
        return [normalizeMessage(choice)];
      }
      return [normalizeMessage(data)];
    } catch (err) {
      try {
        const text = await res.text();
        return [{ role: "assistant", content: text }];
      } catch (_) {
        return [{ role: "assistant", content: String(err) }];
      }
    }
  };

  const send = async () => {
    const content = input.trim();
    if (!content) return;

    const userMsg: Message = { role: "user", content };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const payload = {
        max_new_tokens: 256,
        messages: nextMessages,
        temperature: 0.7,
      };

      const res = await fetch("http://localhost:8000/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const botMessages = await extractMessagesFromResponse(res);
      setMessages((m) => [...m, ...botMessages]);
    } catch (err: any) {
      setMessages((m) => [...m, { role: "assistant", content: `Error: ${err?.message ?? String(err)}` }]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-4 shadow-sm shadow-zinc-200/30 dark:bg-[color:var(--surface)] dark:shadow-black/20">
      <div className="h-124 overflow-y-auto rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-3 text-[color:var(--foreground)]">
        {messages.length === 0 && !loading && (
          <div className="text-center text-[color:var(--muted)]">Start the conversation below.</div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <div
              className={
                "inline-block px-4 py-2 rounded-2xl max-w-[80%] break-words shadow-sm " +
                (m.role === "user"
                  ? "bg-[color:var(--foreground)] text-[color:var(--background)]"
                  : "bg-[color:var(--background)] text-[color:var(--foreground)]")
              }
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-left text-[color:var(--muted)]">...</div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="mt-4 flex gap-2 items-end">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={2}
          placeholder="Type a message and press Enter to send (Shift+Enter for newline)"
          className="flex-1 resize-none rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3 text-sm text-[color:var(--foreground)] shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={send}
          disabled={loading}
          className="h-10 rounded-2xl bg-[color:var(--foreground)] px-5 text-[color:var(--background)] transition disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
