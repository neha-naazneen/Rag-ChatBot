import React, { useState } from "react";

export default function InputBox({ onSend, onReset }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (text.trim() !== "") {
      onSend(text);
      setText("");
    }
  };

  return (
    <div className="input-area">
      <input
        type="text"
        placeholder="Type your question..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
      />
      <button className="send" onClick={handleSend}>Send</button>
      <button className="reset" onClick={onReset}>Reset</button>
    </div>
  );
}
