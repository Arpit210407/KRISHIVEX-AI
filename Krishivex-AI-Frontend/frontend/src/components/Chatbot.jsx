import { useEffect, useRef, useState } from "react";
import api from "../services/api";

// ==========================================
// DEFAULT CHAT
// ==========================================

const DEFAULT_MESSAGES = [
  {
    id: 1,
    sender: "bot",
    text:
      "👋 Namaste! I am Krishivex AI.\n\n" +
      "I can help you with:\n\n" +
      "🌾 Crop Recommendation\n" +
      "🦠 Disease Detection\n" +
      "🌦 Weather\n" +
      "💰 Mandi Prices\n" +
      "🏛 Government Schemes\n" +
      "💧 Irrigation\n" +
      "🌱 Fertilizer Advice\n\n" +
      "How can I help you today?",
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  },
];

const CHAT_STORAGE_KEY = "krishi_chat_history";

// ==========================================
// CHATBOT COMPONENT
// ==========================================

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Chat history loading error:", error);
    }

    return DEFAULT_MESSAGES;
  });

  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  // ==========================================
  // QUICK QUESTIONS
  // ==========================================

  const quickQuestions = [
    "Which crop should I grow?",
    "Today's weather",
    "Government schemes",
    "Current mandi prices",
    "Best fertilizer for wheat",
    "How to detect crop disease?",
  ];

  // ==========================================
  // SAVE CHAT HISTORY
  // ==========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(messages)
      );
    } catch (error) {
      console.error("Chat history saving error:", error);
    }
  }, [messages]);

  // ==========================================
  // AUTO SCROLL
  // ==========================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // ==========================================
  // AUTO FOCUS
  // ==========================================

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      textareaRef.current?.focus();
    }, 150);

    return () => clearTimeout(timer);
  }, [isOpen]);

  // ==========================================
  // TIME FORMAT
  // ==========================================

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // CLEAR CHAT
  // ==========================================

  const clearChat = () => {
    setMessages(DEFAULT_MESSAGES);
    setMessage("");

    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch (error) {
      console.error("Unable to clear chat:", error);
    }
  };

  // ==========================================
  // SEND MESSAGE
  // ==========================================

  const sendMessage = async (customMessage = "") => {
    const text = (customMessage || message).trim();

    if (!text || loading) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text,
      time: getCurrentTime(),
    };

    const updatedMessages = [
      ...messages,
      userMessage,
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      // Exclude current message from history.
      // It will be sent separately as "message".

      const history = updatedMessages
        .slice(0, -1)
        .slice(-6)
        .filter(
          (item) =>
            item &&
            typeof item.text === "string" &&
            ["user", "bot", "assistant"].includes(item.sender)
        )
        .map((item) => ({
          sender: item.sender,
          text: item.text,
        }));

      // ======================================
      // CHATBOT API REQUEST
      // ======================================

      const response = await api.post(
        "/chatbot",
        {
          message: text,
          history,
        },
        {
          timeout: 150000,
        }
      );

      if (
        !response.data ||
        response.data.success !== true ||
        typeof response.data.reply !== "string"
      ) {
        throw new Error(
          response.data?.message ||
            "Invalid response received from AI server."
        );
      }

      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: response.data.reply.trim(),
        time: getCurrentTime(),
      };

      setMessages((previous) => [
        ...previous,
        botMessage,
      ]);
    } catch (error) {
      console.error("KRISHIVEX CHATBOT ERROR:", {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        response: error.response?.data,
      });

      let errorMessage =
        "Unable to connect to Krishivex AI.";

      if (error.code === "ECONNABORTED") {
        errorMessage =
          "AI response is taking too long. Please try again.";
      } else if (error.response?.status === 429) {
        errorMessage =
          "AI server is busy. Please try again shortly.";
      } else if (error.response?.status === 503) {
        errorMessage =
          "AI service is unavailable. Please check Ollama.";
      } else if (error.response?.status === 504) {
        errorMessage =
          "AI response timed out. Please try again.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.code === "ERR_NETWORK") {
        errorMessage =
          "Cannot connect to the backend server.";
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 2,
          sender: "bot",
          text: `⚠ ${errorMessage}`,
          time: getCurrentTime(),
        },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  // ==========================================
  // ENTER KEY
  // ==========================================

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendMessage();
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <>
      {isOpen && (
        <div className="krishi-chatbot">

          {/* HEADER */}

          <div className="chatbot-header">
            <div className="chatbot-header-left">
              <div className="chatbot-logo">
                🌾
              </div>

              <div>
                <h3>Krishivex AI</h3>

                <span className="chatbot-online-status">
                  <span className="chatbot-online-dot"></span>
                  AI Assistant
                </span>
              </div>
            </div>

            <div className="chatbot-header-actions">
              <button
                className="chatbot-new-btn"
                onClick={clearChat}
                title="New Chat"
                type="button"
              >
                ＋
              </button>

              <button
                className="chatbot-close-btn"
                onClick={() => setIsOpen(false)}
                title="Close"
                type="button"
              >
                ✕
              </button>
            </div>
          </div>

          {/* CHAT MESSAGES */}

          <div className="chatbot-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chatbot-message-row ${msg.sender}`}
              >
                {msg.sender === "bot" && (
                  <div className="chatbot-avatar bot-avatar">
                    🌾
                  </div>
                )}

                <div
                  className={`chatbot-message ${
                    msg.sender === "bot"
                      ? "bot-message"
                      : "user-message"
                  }`}
                >
                  <p>{msg.text}</p>
                  <small>{msg.time}</small>
                </div>

                {msg.sender === "user" && (
                  <div className="chatbot-avatar user-avatar">
                    👨‍🌾
                  </div>
                )}
              </div>
            ))}

            {/* TYPING INDICATOR */}

            {loading && (
              <div className="chatbot-message-row bot">
                <div className="chatbot-avatar bot-avatar">
                  🌾
                </div>

                <div className="typing-box">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          {/* QUICK QUESTIONS */}

          {messages.length <= 1 && (
            <div className="chatbot-quick-actions">
              <h4>Quick Questions</h4>

              <div className="chatbot-question-grid">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => sendMessage(question)}
                    disabled={loading}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INPUT */}

          <div className="chatbot-input-container">
            <textarea
              ref={textareaRef}
              rows={1}
              value={message}
              placeholder="Ask anything about farming..."
              onChange={(event) =>
                setMessage(event.target.value)
              }
              onKeyDown={handleKeyDown}
              disabled={loading}
            />

            <button
              className="chatbot-send-btn"
              type="button"
              onClick={() => sendMessage()}
              disabled={loading || !message.trim()}
              aria-label="Send message"
            >
              ➤
            </button>
          </div>

          {/* FOOTER */}

          <div className="chatbot-footer">
            🌱 Powered by
            <strong> Krishivex AI</strong>
          </div>
        </div>
      )}

      {/* FLOATING BUTTON */}

      <button
        type="button"
        className={`chatbot-floating-btn ${
          isOpen ? "active" : ""
        }`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close Chat" : "Open Chat"}
      >
        {isOpen ? (
          <span className="chat-close-icon">
            ✕
          </span>
        ) : (
          <>
            <span className="chat-floating-icon">
              🤖
            </span>

            <span className="chatbot-notification-dot"></span>
          </>
        )}
      </button>
    </>
  );
}

export default Chatbot;