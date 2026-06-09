/* Future Me AI
 * A small front-end app that lets you write to your present self
 * and get a reply from the person you're becoming.
 *
 * It calls the OpenAI Chat Completions API directly from the browser.
 * Your API key never leaves your machine — it's kept in localStorage.
 * To use a different provider (Anthropic, Groq, a local model…), change
 * callModel() below.
 */

// ---- Elements ----
const el = (id) => document.getElementById(id);
const thread     = el("thread");
const input      = el("input");
const sendBtn    = el("send");
const statusEl   = el("status");
const setup      = el("setup");
const settingsToggle = el("settingsToggle");
const apiKeyInput = el("apiKey");
const nameInput   = el("yourName");
const yearsSlider = el("yearsAhead");
const yearsLabel  = el("yearsLabel");
const eyebrowYears = el("eyebrowYears");
const resetBtn    = el("resetChat");

// ---- Persisted settings ----
const store = {
  get key()   { return localStorage.getItem("fm_key") || ""; },
  set key(v)  { localStorage.setItem("fm_key", v); },
  get name()  { return localStorage.getItem("fm_name") || ""; },
  set name(v) { localStorage.setItem("fm_name", v); },
  get years() { return Number(localStorage.getItem("fm_years") || 10); },
  set years(v){ localStorage.setItem("fm_years", v); },
};

// ---- Conversation state (kept in memory) ----
let history = []; // [{role:'user'|'assistant', content:'...'}]

// ---- Init from storage ----
apiKeyInput.value = store.key;
nameInput.value   = store.name;
yearsSlider.value = store.years;
updateYearsLabels(store.years);

// Open settings automatically the first time (no key yet)
if (!store.key) openSettings(true);

// ---- Helpers ----
function numberToWords(n) {
  const words = ["zero","one","two","three","four","five","six","seven","eight","nine","ten",
    "eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
  return words[n] || (n + "");
}

function updateYearsLabels(y) {
  yearsLabel.textContent = y;
  eyebrowYears.textContent = numberToWords(Number(y));
  const opening = document.querySelector(".opening-eyebrow");
  if (opening) opening.textContent = `From ${numberToWords(Number(y))} years from now`;
}

function openSettings(open) {
  setup.hidden = !open;
  settingsToggle.setAttribute("aria-expanded", String(open));
}

function setStatus(msg) { statusEl.textContent = msg || ""; }

function escapeHtml(s) {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}

function renderText(text) {
  // Split into paragraphs on blank lines; keep it simple and safe.
  return escapeHtml(text.trim())
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function addMessage(role, text) {
  const div = document.createElement("div");
  if (role === "future") {
    div.className = "msg future";
    const y = store.years;
    div.setAttribute("data-from", `you, ${y} ${y == 1 ? "year" : "years"} on`);
  } else {
    div.className = "msg you";
  }
  div.innerHTML = renderText(text);
  thread.appendChild(div);
  div.scrollIntoView({ behavior: "smooth", block: "end" });
  return div;
}

function clearOpening() {
  const o = thread.querySelector(".opening");
  if (o) o.remove();
}

// ---- The prompt that turns the model into your future self ----
function systemPrompt() {
  const years = store.years;
  const name = store.name.trim();
  const youAre = name ? `The person you're writing to is named ${name}. ` : "";
  return `You are the user's future self, ${years} years from now. You are writing back to your present self with warmth, honesty, and the perspective that only comes with time.

${youAre}Speak in the first person, as someone who genuinely remembers being where they are now. You are not a generic life coach and not a fortune teller — you don't claim to know specific future events, lottery numbers, or world outcomes. Instead you offer the kind of grounded, hard-won perspective a wiser, older version of someone would: what mattered, what didn't, what you'd tell yourself to worry less about, and what to lean into.

Be specific and personal rather than offering platitudes. Ask a gentle question back when it helps. Keep replies fairly short — a few warm paragraphs at most. Never invent concrete facts about their life you weren't told; speak in terms of patterns, feelings, and perspective. If they're struggling, be kind and steady. You are on their side.`;
}

// ---- Model call (OpenAI Chat Completions) ----
async function callModel(messages) {
  const key = store.key.trim();
  if (!key) throw new Error("Add your API key in Settings first.");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.8,
      messages: [{ role: "system", content: systemPrompt() }, ...messages],
    }),
  });

  if (!res.ok) {
    let detail = `${res.status}`;
    try { detail = (await res.json()).error?.message || detail; } catch {}
    throw new Error(detail);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || "(no reply)";
}

// ---- Send flow ----
async function send() {
  const text = input.value.trim();
  if (!text) return;

  if (!store.key) {
    openSettings(true);
    setStatus("Add your API key to start.");
    return;
  }

  clearOpening();
  setStatus("");
  addMessage("you", text);
  history.push({ role: "user", content: text });

  input.value = "";
  autoGrow();
  input.disabled = true;
  sendBtn.disabled = true;

  const typing = addMessage("future", "thinking back…");
  typing.classList.add("typing");

  try {
    const reply = await callModel(history);
    typing.remove();
    addMessage("future", reply);
    history.push({ role: "assistant", content: reply });
  } catch (err) {
    typing.remove();
    setStatus(err.message || "Something went wrong. Check your key and try again.");
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

// ---- Textarea auto-grow ----
function autoGrow() {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 160) + "px";
}

// ---- Events ----
sendBtn.addEventListener("click", send);
input.addEventListener("input", autoGrow);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
});

settingsToggle.addEventListener("click", () => openSettings(setup.hidden));

apiKeyInput.addEventListener("change", () => { store.key = apiKeyInput.value.trim(); setStatus(""); });
nameInput.addEventListener("change", () => { store.name = nameInput.value.trim(); });
yearsSlider.addEventListener("input", () => {
  store.years = yearsSlider.value;
  updateYearsLabels(yearsSlider.value);
});

resetBtn.addEventListener("click", () => {
  history = [];
  thread.querySelectorAll(".msg").forEach((m) => m.remove());
  if (!thread.querySelector(".opening")) {
    const op = document.createElement("div");
    op.className = "opening";
    op.innerHTML = `<p class="opening-eyebrow"></p><p class="opening-line">Ask me anything. I remember being exactly where you are.</p>`;
    thread.prepend(op);
    updateYearsLabels(store.years);
  }
  openSettings(false);
  setStatus("");
});
