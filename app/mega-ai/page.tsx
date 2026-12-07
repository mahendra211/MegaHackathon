'use client';
import "./mega-ai.css";

import Image from 'next/image';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const suggestions = [
  { icon: '💬', text: 'Introduce yourself.' },
  { icon: '💡', text: 'Explain artificial intelligence.' },
  { icon: '</>', text: 'Help me understand programming.' },
  { icon: '🎓', text: 'What can you help me with?' },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const chatAreaRef = useRef<HTMLElement>(null);

  // Automatically scroll inside the chat area
  useEffect(() => {
    const chatArea = chatAreaRef.current;

    if (chatArea) {
      chatArea.scrollTo({
        top: chatArea.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, loading]);

  async function sendMessage(text?: string) {
    const message = (text ?? input).trim();

    if (!message || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: message },
    ]);

    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error('Invalid server response.');
      }

      if (!response.ok) {
        throw new Error(
          data.error || 'Something went wrong.'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply || 'No response generated.',
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            error instanceof Error
              ? `Error: ${error.message}`
              : 'Something went wrong.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(
    e: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <main className="mega-app">

      {/* HEADER */}
      <header className="mega-header">

        <div className="header-brand">

          <Image
            src="/mega-ai-logo.png"
            alt="MEGA AI Logo"
            width={145}
            height={95}
            className="header-logo"
            priority
          />

          <div className="brand-text">
            <h2>MEGA AI</h2>
            <p>Your College Assistant</p>
          </div>

        </div>

        <div className="online-status">
          <span className="status-dot"></span>
          Mega AI
        </div>

      </header>

      {/* CHAT AREA */}
      <section
        className="chat-area"
        ref={chatAreaRef}
      >

        {messages.length === 0 ? (

          <div className="welcome-screen">

            {/* CENTER LOGO */}
            <div className="main-logo-circle">
              <Image
                src="/mega-ai-logo.png"
                alt="MEGA AI"
                width={145}
                height={120}
                className="main-logo"
              />
            </div>

            <h1>
              Welcome to <span>MEGA AI</span>
            </h1>

            <p className="welcome-description">
              Your college assistant. Ask questions, explore ideas,
              <br className="desktop-break" />
              and get help with your academic activities.
            </p>

            {/* SUGGESTIONS */}
            <div className="suggestions">

              {suggestions.map((item, index) => (
                <button
                  key={index}
                  className="suggestion-card"
                  onClick={() => sendMessage(item.text)}
                >
                  <span className="suggestion-icon">
                    {item.icon}
                  </span>

                  <span>{item.text}</span>
                </button>
              ))}

            </div>

          </div>

        ) : (

          /* CHAT MESSAGES */
          <div className="messages-container">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`message-row ${message.role}`}
              >

                {/* USER MESSAGE */}
                {message.role === 'user' ? (

                  <div className="message-bubble">
                    {message.text}
                  </div>

                ) : (

                  /* MEGA AI RESPONSE - NO ROUND LOGO */
                  <div className="assistant-response">

                    <div className="assistant-brand">
                      <span>MEGA AI</span>
                    </div>

                    <div className="message-bubble">
                      {message.text}
                    </div>

                  </div>

                )}

              </div>
            ))}

            {/* LOADING ANIMATION */}
            {loading && (
              <div className="message-row assistant">

                <div className="assistant-response">

                  <div className="assistant-brand">
                    <span>MEGA AI</span>
                  </div>

                  <div className="message-bubble typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                </div>

              </div>
            )}

          </div>

        )}

      </section>

      {/* MESSAGE INPUT */}
      <footer className="chat-footer">

        <div className="input-container">

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message MEGA AI..."
            rows={1}
          />

          <button
            className="send-button"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >

            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>

            Send

          </button>

        </div>

        <p className="footer-disclaimer">
          <span>ⓘ</span>
          MEGA AI is powered by AI. Responses may contain mistakes.
        </p>

      </footer>

    </main>
  );
}