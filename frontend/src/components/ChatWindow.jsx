import React, { useEffect, useState } from "react";
import Message from "./Message";
import InputBox from "./InputBox";
import { createSession, ask, getHistory, clearSession } from "../api";

export default function ChatWindow() {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // create new session on mount
  useEffect(() => {
    (async () => {
      const sid = await createSession();
      setSessionId(sid);
      const hist = await getHistory(sid);
      setMessages(hist);
    })();
  }, []);

  const handleSend = async (text) => {
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);
    const res = await ask(sessionId, text);
    setMessages((prev) => [...prev, { role: "assistant", content: res.answer }]);
    setLoading(false);
  };

  const handleReset = async () => {
    if (sessionId) {
      await clearSession(sessionId);
      setMessages([]);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((m, i) => (
          <Message key={i} role={m.role} content={m.content} />
        ))}
        {loading && <Message role="assistant" content="..." />}
      </div>
      <InputBox onSend={handleSend} onReset={handleReset} />
    </div>
  );
}
