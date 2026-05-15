// ── DOM refs ────────────────────────────────────────────────
const messagesDiv     = document.getElementById("messages");
const input           = document.getElementById("chat-input");
const sendBtn         = document.getElementById("send-btn");
const clearHistoryBtn = document.getElementById("clear-history-btn");
const getTypingElement = () => document.getElementById("typing-indicator");

// ── helpers ─────────────────────────────────────────────────
function getTime() {
    const d = new Date();
    return d.getHours().toString().padStart(2, "0") + ":" +
           d.getMinutes().toString().padStart(2, "0");
}

function appendMessage(role, text) {
    const isUser = role === "user";

    const msg = document.createElement("div");
    msg.className = "msg " + (isUser ? "user" : "bot");

    msg.innerHTML = `
        <div class="msg-avatar">${isUser ? "S" : "AI"}</div>
        <div class="msg-content">
            <div class="msg-meta">${isUser ? "You" : "Nova"} · ${getTime()}</div>
            <div class="bubble">${text}</div>
        </div>`;

    const typingEl = getTypingElement();
    if (typingEl) {
        messagesDiv.insertBefore(msg, typingEl);
    } else {
        messagesDiv.appendChild(msg);
    }
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function showTyping() {
    const typingEl = getTypingElement();
    if (typingEl) {
        typingEl.style.display = "flex";
    }
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function hideTyping() {
    const typingEl = getTypingElement();
    if (typingEl) {
        typingEl.style.display = "none";
    }
}

// ── LLM fetch ───────────────────────────────────────────────
const datafetcher = async (history) => {
    try {
        const res = await fetch("http://localhost:11434/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama3.2:3b",
                messages: history,
                stream: false
            })
        });

        const data = await res.json();
        return data.message.content;

    } catch (error) {
        console.error("Ollama fetch error:", error);
        return "Failed to connect to Ollama. Make sure it's running on port 11434.";
    }
};

// ── conversation state ───────────────────────────────────────
const initialSystemPrompt = {
    role: "system",
    content: "You are Nova, an AI assistant. Answer conversationally and helpfully."
};

let history = [initialSystemPrompt];

// ── send logic ───────────────────────────────────────────────
const sendMessage = async () => {
    const text = input.value.trim();
    if (!text) return;

    appendMessage("user", text);
    input.value = "";
    input.style.height = "auto";

    history.push({ role: "user", content: text });

    showTyping();
    const reply = await datafetcher(history);
    hideTyping();

    appendMessage("bot", reply);
    history.push({ role: "assistant", content: reply });
};

// ── reset conversation ───────────────────────────────────────
const resetConversation = () => {
    history = [initialSystemPrompt];
    messagesDiv.innerHTML = `
        <div class="day-divider">today</div>
        <div class="msg bot">
          <div class="msg-avatar">AI</div>
          <div class="msg-content">
            <div class="msg-meta">Nova · ${getTime()}</div>
            <div class="bubble">
              Hey! I'm Nova — your AI assistant. Ask me anything. What's on your mind?
            </div>
          </div>
        </div>
        <div class="msg bot" id="typing-indicator" style="display:none;">
          <div class="msg-avatar">AI</div>
          <div class="msg-content">
            <div class="bubble typing-bubble">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
    `;
    input.value = "";
    input.style.height = "auto";
};

// ── events ───────────────────────────────────────────────────
sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// auto-resize textarea
input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
});

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", resetConversation);
}