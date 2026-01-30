import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false); // loader
  const chatBoxRef = useRef(null);

  // Scroll automatique
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMsg = { text: inputMessage, from: "user" };
    setMessages([...messages, userMsg]);
    setHistory([...history, userMsg]);
    setInputMessage("");

    // Activer le loader
    setLoading(true);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/chat", {
        message: inputMessage,
      });

      const botMsg = {
        text: response.data.reply,
        from: "bot",
        icon: "🤗",
      };

      setMessages((prev) => [...prev, botMsg]);
      setHistory((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg = { text: "Erreur serveur...", from: "bot", icon: "⚠️" };
      setMessages((prev) => [...prev, errorMsg]);
      setHistory((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false); // désactiver le loader
    }
  };

  return (
    <div className="app-wrapper">
      {/* Dashboard latéral */}
      <div className="dashboard">
        <div className="logo">💖</div>
        <h2>Historique</h2>
        <div className="history-list">
          {history.length === 0 ? (
            <p style={{ fontSize: "0.8rem", color: "#ddd" }}>Aucun message</p>
          ) : (
            history.map((msg, idx) => (
              <div
                key={idx}
                className={`history-message ${msg.from === "user" ? "user" : "bot"}`}
              >
                {msg.from === "bot" && msg.icon && <span>{msg.icon} </span>}
                {msg.text.length > 30
                  ? msg.text.slice(0, 30) + "…"
                  : msg.text}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat principal */}
      <div className="chat-container">
        <h1>Assistance pour la santé mentale:AI-HeartTalk 💖</h1>
        <p className="slogan">
          💬 Bienvenue sur AI-HeartTalk ♥️. Parlez, respirez 🌿 et laissez-nous vous écouter 🤗
        </p>

        <div className="chat-box" ref={chatBoxRef}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message ${msg.from === "user" ? "user-message" : "bot-message"}`}
            >
              {msg.from === "bot" && msg.icon && (
                <span className="bot-icon">{msg.icon}</span>
              )}
              {msg.text}
            </div>
          ))}

          {loading && <div className="loader">Le bot réfléchit... ⏳</div>}
        </div>

        {/* Input avec icône */}
        <div className="input-area">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Écris ton message ici..."
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
}

export default App;
