import React from "react";
import ChatWindow from "./components/ChatWindow";
import "./styles/chat.css";

function App() {
  return (
    <div className="chat-wrapper">
      <div className="chat-header">💬 News Chatbot</div>
      <ChatWindow />
    </div>
  );
}

export default App;
