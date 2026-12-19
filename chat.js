// Floating AI chat button for the portfolio.
// Paste your Cloudflare Worker URL below once it's deployed (see README.md).
// The OpenRouter API key lives ONLY in the Worker, never in this file.
const CHAT_ENDPOINT = "";

(() => {
  const css = `
  #cb-btn{position:fixed;right:20px;bottom:20px;z-index:50;height:56px;padding:0 20px;border:1px solid #111;background:#ffe600;color:#111;font:500 16px "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;box-shadow:4px 4px 0 #111}
  #cb-btn:focus-visible,#cb-panel button:focus-visible,#cb-panel input:focus-visible{outline:3px solid #ffe600;outline-offset:2px}
  #cb-panel{position:fixed;right:20px;bottom:88px;z-index:50;width:min(380px,calc(100vw - 32px));height:min(520px,calc(100vh - 120px));display:none;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#111);border:1px solid var(--ink,#111);box-shadow:6px 6px 0 var(--ink,#111);font:15px/1.5 "Hanken Grotesk",system-ui,sans-serif}
  #cb-panel.open{display:flex}
  #cb-head{display:flex;justify-content:space-between;align-items:center;padding:10px 10px 10px 16px;border-bottom:1px solid var(--ink,#111)}
  #cb-head b{font-weight:500}
  #cb-head button{width:44px;height:44px;border:0;background:none;color:inherit;font-size:22px;cursor:pointer}
  #cb-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
  .cb-m{max-width:85%;padding:8px 12px;white-space:pre-wrap;overflow-wrap:anywhere}
  .cb-bot{align-self:flex-start;background:var(--plane,#d8d8d4)}
  .cb-me{align-self:flex-end;background:#ffe600;color:#111}
  .cb-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}
  .cb-chips button{min-height:36px;padding:0 10px;border:1px solid var(--ink,#111);background:none;color:inherit;font:inherit;font-size:14px;cursor:pointer}
  #cb-form{display:flex;border-top:1px solid var(--ink,#111)}
  #cb-in{flex:1;min-width:0;height:48px;padding:0 14px;border:0;background:var(--bg,#fff);color:inherit;font:inherit;font-size:16px}
  #cb-send{width:72px;border:0;border-left:1px solid var(--ink,#111);background:#111;color:#fff;font:inherit;cursor:pointer}
  @media(max-width:600px){#cb-panel{right:16px;bottom:84px}#cb-btn{right:16px;bottom:16px}}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
  document.body.insertAdjacentHTML("beforeend", `
    <button id="cb-btn" aria-expanded="false" aria-controls="cb-panel">Ask my AI</button>
    <div id="cb-panel" role="dialog" aria-label="Chat with Drew's AI assistant">
      <div id="cb-head"><b>Drew's AI assistant</b><button id="cb-x" aria-label="Close chat">×</button></div>
      <div id="cb-log" aria-live="polite"></div>
      <div class="cb-chips" id="cb-chips"></div>
      <form id="cb-form"><input id="cb-in" placeholder="Ask about my projects…" autocomplete="off" maxlength="500" aria-label="Message"><button id="cb-send">Send</button></form>
    </div>`);

  const $ = id => document.getElementById(id);
  const log = $("cb-log"), input = $("cb-in"), panel = $("cb-panel"), btn = $("cb-btn");
  const history = [];
  const say = (text, who) => {
    const d = document.createElement("div");
    d.className = "cb-m " + (who === "me" ? "cb-me" : "cb-bot");
    d.textContent = text; // textContent, never innerHTML: model output is untrusted
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };
  const toggle = open => {
    panel.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    if (open) input.focus();
  };
  btn.onclick = () => toggle(!panel.classList.contains("open"));
  $("cb-x").onclick = () => toggle(false);
  document.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });

  say("Hi! I'm Drew's AI assistant. Ask me about his projects or how to get in touch.");
  const starters = ["What projects has Drew built?", "What is he looking for?", "How do I contact him?"];
  $("cb-chips").innerHTML = starters.map(s => `<button type="button">${s}</button>`).join("");
  $("cb-chips").onclick = e => { if (e.target.tagName === "BUTTON") { input.value = e.target.textContent; send(); } };

  let busy = false;
  async function send() {
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = ""; $("cb-chips")?.remove();
    say(text, "me"); history.push({ role: "user", content: text });
    if (!CHAT_ENDPOINT) {
      say("My AI assistant is coming soon! For now, email me at mrdrewster23@gmail.com.");
      return;
    }
    busy = true; const wait = say("…");
    try {
      const r = await fetch(CHAT_ENDPOINT, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      const data = await r.json();
      const reply = data.reply || data.error || "Sorry, something went wrong.";
      wait.textContent = reply;
      if (data.reply) history.push({ role: "assistant", content: reply });
    } catch {
      wait.textContent = "Couldn't reach the assistant. Try again in a moment.";
    } finally { busy = false; }
  }
  $("cb-form").onsubmit = e => { e.preventDefault(); send(); };
})();
