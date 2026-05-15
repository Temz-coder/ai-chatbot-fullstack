import ChatbotIcon from "./components/ChatbotIcon";
import "./index.css";
import ChatMessage from "./components/ChatMessage";
// import { useState } from "react";
import { useState, useEffect, useRef } from "react";
// import React from "react";

import { Chatform } from "./components/Chatform";

import { companyInfo } from "./companyInfo";

const App = () => {
  const [chatHistory, setChatHistory] = useState([
    {
      hideInChat: true,
      role: "model",
      text: companyInfo,
    },
  ]);

  const [showChatbot, setShowChatbot] = useState(false);
  const chatBodyRef = useRef();

  // const generateBotResponse = async (history) => {
  //   history = history.map(({ role, text }) => ({ role, parts: [{ text }] }));

  //   const requestOptions = {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify({ contents: history }),
  //   };

  //   try {
  //     const API_URL = import.meta.env.VITE_API_URL;
  //     if (!API_URL)
  //       throw new Error("API URL is missing! Check your .env file.");

  //     const response = await fetch(API_URL, requestOptions);
  //     const data = await response.json();

  //     if (!response.ok) {
  //       throw new Error(data.error?.message || "Something went wrong!");
  //     }

  //     const botReply = data.candidates[0].content.parts[0].text;

  //     setChatHistory((prev) => [
  //       ...prev.filter((msg) => msg.text !== "Thinking..."),
  //       { role: "model", text: botReply },
  //     ]);
  //   } catch (error) {
  //     console.error("Error:", error.message);
  //     setChatHistory((prev) => [
  //       ...prev.filter((msg) => msg.text !== "Thinking..."),
  //       { role: "model", text: "Sorry, something went wrong. Try again!" },
  //     ]);
  //   }
  // };

  const generateBotResponse = async (history) => {
    // Helper to format the history for our new server
    // We just need the last message text for this simple setup
    const userMessage = history[history.length - 1].text;

    try {
      // 1. Talk to your new local server instead of Google
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Something went wrong!");

      // 2. Get the bot's reply from your server's response
      const botReply = data.text;

      // 3. Update the chat UI
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Thinking..."),
        { role: "model", text: botReply },
      ]);
    } catch (error) {
      console.error("Error:", error.message);
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Thinking..."),
        {
          role: "model",
          text: "Sorry, I'm having trouble connecting to my brain right now. Try again!",
        },
      ]);
    }
  };

  useEffect(() => {
    // Auto scroll whenever chat history updates
    chatBodyRef.current.scrollTo({
      top: chatBodyRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chatHistory]);

  return (
    /* This main container controls whether the popup is visible via the CSS class */
    <div className={`container ${showChatbot ? "show-chatbot" : ""}`}>
      {/* 1. THE TOGGLE BUTTON (The purple circle) */}
      <button
        onClick={() => setShowChatbot((prev) => !prev)}
        id="chatbot-toggler"
      >
        <span className="material-symbols-rounded">mode_comment</span>
        <span className="material-symbols-rounded">close</span>
      </button>

      {/* 2. THE CHATBOT WINDOW */}
      <div className="chatbot-popup">
        {/* Chatbot Header */}
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <h2 className="logo-text">Chatbot</h2>
          </div>
          <button
            onClick={() => setShowChatbot(false)}
            className="material-symbols-rounded"
          >
            keyboard_arrow_down
          </button>
        </div>

        {/* Chatbot Body */}
        <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <p className="message-text">
              Hey there 👋 <br /> How can I help you today?
            </p>
          </div>
          {/* Dynamic Messages */}
          {chatHistory.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        {/* Chatbot Footer */}
        <div className="chat-footer">
          <Chatform
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            generateBotResponse={generateBotResponse}
          />
        </div>
      </div>
    </div>
  );
};
export default App;
