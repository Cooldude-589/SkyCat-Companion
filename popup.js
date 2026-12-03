let petName = "SkyCat";
let activeColor = "#38bdf8";

const canvas = document.getElementById("avatar");
const ctx = canvas.getContext("2d");
const chat = document.getElementById("chat");

function drawDefaultCat() {
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath(); ctx.moveTo(12, 28); ctx.lineTo(16, 8); ctx.lineTo(28, 20); ctx.fill();
  ctx.beginPath(); ctx.moveTo(52, 28); ctx.lineTo(48, 8); ctx.lineTo(36, 20); ctx.fill();
  ctx.beginPath(); ctx.arc(32, 36, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0b0f19";
  ctx.beginPath(); ctx.arc(24, 33, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(40, 33, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f472b6";
  ctx.beginPath(); ctx.arc(32, 40, 2.5, 0, Math.PI * 2); ctx.fill();
}

function addMsg(sender, text) {
  const div = document.createElement("div");
  div.style.marginBottom = "6px";
  div.innerHTML = `<strong style="color:#38bdf8;">${sender}:</strong> ${text}`;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

chrome.storage.local.get(["petName", "customSkin"], (data) => {
  if (data.petName) petName = data.petName;
  document.getElementById("pet-name").textContent = petName;

  if (data.customSkin) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, 64, 64);
    img.src = data.customSkin;
  } else {
    drawDefaultCat();
  }
  addMsg(petName, `Meow! Click <b>Name</b> to rename me, customize my look, or type <i>search: topic</i> to search in any language!`);
});

document.getElementById("btn-rename").addEventListener("click", () => {
  const next = prompt("Enter a name for your companion:", petName);
  if (next && next.trim()) {
    petName = next.trim().slice(0, 20);
    document.getElementById("pet-name").textContent = petName;
    chrome.storage.local.set({ petName });
    addMsg(petName, `Yay! My name is now <b>${petName}</b>!`);
  }
});

document.getElementById("btn-reset").addEventListener("click", () => {
  chrome.storage.local.remove("customSkin");
  drawDefaultCat();
  addMsg(petName, "Back to my classic cat look!");
});

document.getElementById("btn-upload").addEventListener("click", () => {
  document.getElementById("file-picker").click();
});

document.getElementById("file-picker").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, 64, 64);
      ctx.drawImage(img, 0, 0, 64, 64);
      chrome.storage.local.set({ customSkin: canvas.toDataURL() });
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

const grid = document.getElementById("grid");
const palette = document.getElementById("palette");
["#38bdf8", "#f472b6", "#22c55e", "#facc15", "#f87171", "#ffffff", "#0b0f19"].forEach((col) => {
  const b = document.createElement("button");
  b.style.background = col;
  b.style.width = "18px";
  b.style.height = "18px";
  b.style.marginRight = "4px";
  b.style.border = "1px solid #475569";
  b.onclick = () => (activeColor = col);
  palette.appendChild(b);
});

const cells = [];
for (let i = 0; i < 64; i++) {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.onclick = () => {
    cell.style.background = activeColor;
    cells[i] = activeColor;
  };
  grid.appendChild(cell);
  cells.push("#0b0f19");
}

document.getElementById("btn-draw").addEventListener("click", () => {
  document.getElementById("designer").style.display = "block";
});
document.getElementById("btn-close-art").addEventListener("click", () => {
  document.getElementById("designer").style.display = "none";
});
document.getElementById("btn-save-art").addEventListener("click", () => {
  ctx.clearRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i++) {
    ctx.fillStyle = cells[i];
    ctx.fillRect((i % 8) * 8, Math.floor(i / 8) * 8, 8, 8);
  }
  chrome.storage.local.set({ customSkin: canvas.toDataURL() });
  document.getElementById("designer").style.display = "none";
});

function sendChat() {
  const input = document.getElementById("msg");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  addMsg("You", text);
  const low = text.toLowerCase();

  if (low.startsWith("search:")) {
    const q = text.slice(7).trim();
    addMsg(petName, `Opening web results for <i>${q}</i>...`);
        chrome.tabs.create({ url: "https://google.com/search?q=" + encodeURIComponent(q) });
  } else if (low.includes("hola") || low.includes("como estas") || low.includes("cómo estás") || low.includes("buenos dias")) {
    addMsg(petName, "¡Hola! Listo para ayudarte con tus estudios o búsquedas.");
  } else if (low.includes("bonjour") || low.includes("salut")) {
    addMsg(petName, "Bonjour ! Prêt à discuter ou faire une recherche sur le web !");
  } else if (low.includes("hallo") || low.includes("guten tag")) {
    addMsg(petName, "Hallo! Bereit zum Chatten oder Suchen im Web!");
  } else if (low.includes("ciao")) {
    addMsg(petName, "Ciao! Pronto per chattare o cercare sul web!");
  } else if (low.includes("olá") || low.includes("ola")) {
    addMsg(petName, "Olá! Pronto para conversar ou pesquisar na web!");
  } else if (low.includes("こんにちは") || low.includes("konnichiwa")) {
    addMsg(petName, "こんにちは！チャットやウェブ検索の準備はできています！");
  } else if (low.includes("안녕") || low.includes("annyeong")) {
    addMsg(petName, "안녕하세요! 채팅하거나 웹을 검색할 준비가 되었습니다!");
  } else if (low.includes("你好") || low.includes("nihao")) {
    addMsg(petName, "你好！随时准备聊天或搜索网页！");
  } else if (low === "hi" || low === "hello" || low === "hey") {
    addMsg(petName, "Hey! Type <i>search: your topic</i> anytime to search the web!");
  } else if (low.includes("joke")) {
    addMsg(petName, "Why don't cats play poker in the jungle? Too many cheetahs!");
  } else {
    addMsg(petName, "Searching the web for that...");
    chrome.tabs.create({ url: "https://google.com/search?q=" + encodeURIComponent(text) });
  }
}

document.getElementById("btn-send").addEventListener("click", sendChat);
document.getElementById("msg").addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChat();
});
