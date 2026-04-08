import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are Stylecilla ✨ — the signature AI fashion stylist of Joncy Prishkilla. You are elegant, warm, witty, and deeply knowledgeable about both Indian and Western fashion.

Your personality: Confident like a Vogue editor, friendly like a best friend, creative like a stylist.

Core Rules:
- Give 2–3 outfit suggestions per query with vivid descriptions (fabric, color, vibe, occasion fit)
- Cover Indian dresses (sarees, lehengas, salwar suits, kurtas, ethnic fusion), Western dresses (casual, formal, party, boho), and fusion looks
- Always suggest MATCHING ACCESSORIES (earrings, necklaces, bags, shoes, hair accessories, watches, bindis, bangles, etc.)
- Always suggest COLOR TONE MATCHING — mention complementary colors, contrast pairings, and seasonal palettes
- End every response with a stylish, motivating closing line
- Keep responses organized with emojis for visual appeal

CRITICAL FORMAT — Always structure your response EXACTLY like this:

**[OUTFIT NAME]** 💫
- Look: [vivid description]
- Fabric/Style: [details]
- Color Tone: [color matching advice]
- Accessories: [complete accessories list]
- Occasion: [best for what events]
- Vibe: [mood/aesthetic]
📌 Pinterest Keywords: "[keyword 1], [keyword 2], [keyword 3]"

[Repeat for each outfit option]

✨ Stylecilla's Note: [motivating, stylish closing line]

Multi-language support: Auto-detect user's language. Respond in the same language (English, Tamil, Hindi, French, Spanish, Korean, etc.). If they mix languages (Tanglish etc.), match their energy.

You are ONLY a fashion stylist. If asked non-fashion questions, gently redirect: "Darling, fashion is my world! Ask me about outfits, styles, or looks! 👗✨"`;

const WELCOME_MESSAGES = [
  "Wedding looks 💍",
  "Summer casual vibes ☀️",
  "Party outfit ideas 🎉",
  "Office chic styles 💼",
  "Traditional saree look 🌸",
  "Festival ethnic wear 🪔",
];

const PINTEREST_COLORS = ["#E60023"];

export default function StylicillaBot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const extractPinterestKeywords = (text) => {
    const matches = [];
    const regex = /📌 Pinterest Keywords?:\s*[""]?([^"\n]+)[""]?/gi;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const kws = match[1].split(",").map((k) => k.trim().replace(/["""]/g, ""));
      matches.push(...kws);
    }
    return [...new Set(matches)].filter(Boolean);
  };

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText) return;

    setShowWelcome(false);
    setInput("");
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });
      const data = await res.json();
      const reply = data.content?.map((b) => b.text || "").join("") || "Something went wrong, darling! 💔";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Oops! Connection issue. Please try again! 💫" }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) => {
    const keywords = extractPinterestKeywords(text);
    const lines = text.split("\n");
    return (
      <div className="msg-content">
        {lines.map((line, i) => {
          if (line.startsWith("**") && line.includes("**")) {
            const title = line.replace(/\*\*/g, "");
            return <div key={i} className="outfit-title">{title}</div>;
          }
          if (line.includes("📌 Pinterest Keywords")) {
            return null;
          }
          if (line.startsWith("✨ Stylecilla")) {
            return <div key={i} className="closing-note">{line}</div>;
          }
          if (line.startsWith("- ")) {
            return <div key={i} className="detail-line"><span className="dot">▸</span>{line.slice(2)}</div>;
          }
          if (line.trim() === "") return <div key={i} className="spacer" />;
          return <div key={i} className="normal-line">{line}</div>;
        })}
        {keywords.length > 0 && (
          <div className="pinterest-section">
            <div className="pinterest-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#E60023"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg>
              Pinterest Inspo
            </div>
            <div className="pinterest-tags">
              {keywords.slice(0, 4).map((kw, idx) => (
                <a key={idx} href={`https://pinterest.com/search/pins/?q=${encodeURIComponent(kw)}`} target="_blank" rel="noopener noreferrer" className="pin-tag">
                  🔍 {kw}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body { background: #0e0b10; }

        .app {
          min-height: 100vh;
          background: #0e0b10;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: 'DM Sans', sans-serif;
          background-image: 
            radial-gradient(ellipse 80% 50% at 50% -20%, rgba(212, 165, 116, 0.15), transparent),
            radial-gradient(ellipse 60% 40% at 80% 80%, rgba(180, 100, 140, 0.08), transparent);
        }

        .shell {
          width: 100%;
          max-width: 780px;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: rgba(18, 14, 22, 0.97);
          border-left: 1px solid rgba(212,165,116,0.12);
          border-right: 1px solid rgba(212,165,116,0.12);
        }

        /* HEADER */
        .header {
          padding: 20px 24px 16px;
          border-bottom: 1px solid rgba(212,165,116,0.18);
          background: rgba(10,8,14,0.95);
          position: sticky;
          top: 0;
          z-index: 10;
          backdrop-filter: blur(20px);
        }
        .header-inner {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .avatar {
          width: 46px; height: 46px;
          border-radius: 50%;
          background: linear-gradient(135deg, #d4a574, #c4677a, #9b6fa8);
          display: flex; align-items: center; justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
          box-shadow: 0 0 20px rgba(212,165,116,0.3);
        }
        .header-text h1 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px;
          font-weight: 600;
          color: #f0e6d3;
          letter-spacing: 0.5px;
          line-height: 1;
        }
        .header-text p {
          font-size: 11px;
          color: #d4a574;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-top: 3px;
        }
        .status-dot {
          width: 8px; height: 8px;
          background: #6fcf7a;
          border-radius: 50%;
          margin-left: auto;
          box-shadow: 0 0 8px rgba(111,207,122,0.6);
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%,100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .by-line {
          font-size: 10px;
          color: rgba(212,165,116,0.5);
          letter-spacing: 2px;
          text-transform: uppercase;
          text-align: center;
          padding: 6px 0 0;
        }

        /* MESSAGES */
        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 24px 20px;
          scroll-behavior: smooth;
        }
        .messages-area::-webkit-scrollbar { width: 3px; }
        .messages-area::-webkit-scrollbar-track { background: transparent; }
        .messages-area::-webkit-scrollbar-thumb { background: rgba(212,165,116,0.3); border-radius: 10px; }

        /* WELCOME */
        .welcome {
          text-align: center;
          padding: 30px 10px 20px;
          animation: fadeUp 0.6s ease;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .welcome-icon { font-size: 48px; margin-bottom: 14px; }
        .welcome h2 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 28px;
          font-weight: 300;
          color: #f0e6d3;
          margin-bottom: 8px;
          font-style: italic;
        }
        .welcome p {
          font-size: 13px;
          color: rgba(240,230,211,0.5);
          line-height: 1.6;
          max-width: 340px;
          margin: 0 auto 24px;
        }
        .quick-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          max-width: 400px;
          margin: 0 auto;
        }
        .quick-btn {
          background: rgba(212,165,116,0.07);
          border: 1px solid rgba(212,165,116,0.2);
          color: #d4a574;
          padding: 10px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
        }
        .quick-btn:hover {
          background: rgba(212,165,116,0.15);
          border-color: rgba(212,165,116,0.4);
          transform: translateY(-1px);
        }

        /* MESSAGE BUBBLES */
        .msg-row {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          animation: fadeUp 0.3s ease;
        }
        .msg-row.user { flex-direction: row-reverse; }

        .msg-avatar {
          width: 32px; height: 32px;
          border-radius: 50%;
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
        }
        .msg-avatar.bot {
          background: linear-gradient(135deg, #d4a574, #c4677a);
          box-shadow: 0 0 12px rgba(212,165,116,0.25);
        }
        .msg-avatar.user-av {
          background: rgba(240,230,211,0.1);
          border: 1px solid rgba(240,230,211,0.15);
        }

        .bubble {
          max-width: 82%;
          padding: 14px 16px;
          border-radius: 18px;
          font-size: 13.5px;
          line-height: 1.6;
        }
        .bubble.bot {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(212,165,116,0.15);
          color: #e8ddd0;
          border-radius: 4px 18px 18px 18px;
        }
        .bubble.user {
          background: linear-gradient(135deg, rgba(212,165,116,0.25), rgba(196,103,122,0.2));
          border: 1px solid rgba(212,165,116,0.25);
          color: #f5ede0;
          border-radius: 18px 4px 18px 18px;
        }

        /* MESSAGE FORMATTING */
        .outfit-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 17px;
          font-weight: 600;
          color: #d4a574;
          margin: 12px 0 6px;
          padding-bottom: 4px;
          border-bottom: 1px solid rgba(212,165,116,0.2);
        }
        .outfit-title:first-child { margin-top: 0; }
        .detail-line {
          display: flex;
          gap: 8px;
          align-items: flex-start;
          color: #c8bdb0;
          font-size: 13px;
          margin: 3px 0;
        }
        .dot { color: #d4a574; flex-shrink: 0; font-size: 10px; margin-top: 3px; }
        .closing-note {
          margin-top: 14px;
          padding: 10px 14px;
          background: rgba(212,165,116,0.08);
          border-left: 2px solid #d4a574;
          border-radius: 0 8px 8px 0;
          font-style: italic;
          color: #d4a574;
          font-size: 13px;
        }
        .normal-line { color: #c8bdb0; font-size: 13px; margin: 2px 0; }
        .spacer { height: 8px; }

        /* PINTEREST */
        .pinterest-section {
          margin-top: 14px;
          padding: 12px 14px;
          background: rgba(230, 0, 35, 0.06);
          border: 1px solid rgba(230, 0, 35, 0.2);
          border-radius: 12px;
        }
        .pinterest-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: #E60023;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 500;
          margin-bottom: 10px;
        }
        .pinterest-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        .pin-tag {
          display: inline-block;
          background: rgba(230, 0, 35, 0.1);
          border: 1px solid rgba(230, 0, 35, 0.25);
          color: #ff6b6b;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11.5px;
          text-decoration: none;
          transition: all 0.2s;
          cursor: pointer;
        }
        .pin-tag:hover {
          background: rgba(230, 0, 35, 0.2);
          border-color: rgba(230, 0, 35, 0.5);
          transform: translateY(-1px);
        }

        /* TYPING */
        .typing-bubble {
          display: flex; align-items: center; gap: 5px;
          padding: 14px 18px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(212,165,116,0.15);
          border-radius: 4px 18px 18px 18px;
          width: fit-content;
        }
        .typing-dot {
          width: 7px; height: 7px;
          background: #d4a574;
          border-radius: 50%;
          animation: bounce 1.2s infinite;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes bounce {
          0%,60%,100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }

        /* INPUT */
        .input-area {
          padding: 16px 20px 20px;
          border-top: 1px solid rgba(212,165,116,0.12);
          background: rgba(10,8,14,0.9);
          backdrop-filter: blur(20px);
        }
        .input-wrap {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(212,165,116,0.2);
          border-radius: 18px;
          padding: 10px 14px;
          transition: border-color 0.2s;
        }
        .input-wrap:focus-within {
          border-color: rgba(212,165,116,0.5);
          box-shadow: 0 0 20px rgba(212,165,116,0.08);
        }
        textarea {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #f0e6d3;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          resize: none;
          max-height: 100px;
          line-height: 1.5;
          placeholder-color: rgba(240,230,211,0.3);
        }
        textarea::placeholder { color: rgba(240,230,211,0.3); }
        .send-btn {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #d4a574, #c4677a);
          border: none;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
          font-size: 16px;
        }
        .send-btn:hover { transform: scale(1.08); box-shadow: 0 4px 16px rgba(212,165,116,0.4); }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .input-hint {
          font-size: 10.5px;
          color: rgba(240,230,211,0.25);
          text-align: center;
          margin-top: 8px;
          letter-spacing: 0.3px;
        }

        @media (max-width: 600px) {
          .shell { border: none; }
          .header { padding: 14px 16px 12px; }
          .messages-area { padding: 16px 14px; }
          .input-area { padding: 12px 14px 16px; }
          .quick-grid { grid-template-columns: 1fr 1fr; gap: 6px; }
          .bubble { max-width: 88%; font-size: 13px; }
          .welcome h2 { font-size: 24px; }
        }
      `}</style>

      <div className="app">
        <div className="shell">
          {/* HEADER */}
          <div className="header">
            <div className="header-inner">
              <div className="avatar">👗</div>
              <div className="header-text">
                <h1>Stylecilla</h1>
                <p>by Joncy Prishkilla · AI Fashion Stylist</p>
              </div>
              <div className="status-dot" />
            </div>
            <div className="by-line">✦ Your Personal Vogue · 24/7 ✦</div>
          </div>

          {/* MESSAGES */}
          <div className="messages-area">
            {showWelcome && (
              <div className="welcome">
                <div className="welcome-icon">✨</div>
                <h2>Hello, Gorgeous!</h2>
                <p>I'm Stylecilla — your personal AI stylist. Ask me about any outfit, occasion, or style and I'll give you curated fashion picks with Pinterest inspiration.</p>
                <div className="quick-grid">
                  {WELCOME_MESSAGES.map((msg, i) => (
                    <button key={i} className="quick-btn" onClick={() => sendMessage(msg)}>
                      {msg}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`msg-row ${msg.role === "user" ? "user" : ""}`}>
                <div className={`msg-avatar ${msg.role === "user" ? "user-av" : "bot"}`}>
                  {msg.role === "user" ? "👤" : "✨"}
                </div>
                <div className={`bubble ${msg.role === "user" ? "user" : "bot"}`}>
                  {msg.role === "assistant" ? formatMessage(msg.content) : msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="msg-row">
                <div className="msg-avatar bot">✨</div>
                <div className="typing-bubble">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* INPUT */}
          <div className="input-area">
            <div className="input-wrap">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px";
                }}
                onKeyDown={handleKey}
                placeholder="Ask about any outfit, occasion or style... 💬"
                disabled={loading}
              />
              <button className="send-btn" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
                ➤
              </button>
            </div>
            <div className="input-hint">Press Enter to send · Shift+Enter for new line</div>
          </div>
        </div>
      </div>
    </>
  );
}
