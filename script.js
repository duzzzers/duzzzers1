const ACCESS_KEY = "Y1OA01-F33JNB-F893-JB8G";
const app = document.getElementById("app");
const accessOverlay = document.getElementById("accessOverlay");
const loadingOverlay = document.getElementById("loadingOverlay");
const accessInput = document.getElementById("accessInput");
const accessError = document.getElementById("accessError");
const submitAccess = document.getElementById("submitAccess");
const loadingTitle = document.getElementById("loadingTitle");
const loadingText = document.getElementById("loadingText");
const runtimeEl = document.getElementById("runtime");
const accountList = document.getElementById("accountList");
const output = document.getElementById("output");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalInput = document.getElementById("modalInput");
const modalConfirm = document.getElementById("modalConfirm");
const modalCancel = document.getElementById("modalCancel");

let startTime = null;
let runtimeTimer = null;
let generatorTimer = null;
let generatedCount = 0;
let modalResolver = null;

const names = ["Ari", "Nova", "Mika", "Jules", "Kai", "Rin", "Skye", "Zane", "Ira", "Noel"];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randStr = (len, chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyz") =>
  Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

const formatTime = (secs) => {
  const h = String(Math.floor(secs / 3600)).padStart(2, "0");
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

function updateRuntime() {
  if (!startTime) return;
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  runtimeEl.textContent = formatTime(elapsed);
}

function addAccountLine(line) {
  const li = document.createElement("li");
  li.textContent = line;
  accountList.appendChild(li);
}

function generateAccount() {
  const account = `${randStr(10, "ABCDEFGHIJKLMNOPQRSTUVWXYZ")}:${randStr(9, "abcdefghijklmnopqrstuvwxyz0123456789")}`;
  addAccountLine(account);
  return account;
}

function generateVGXKey() {
  return `VGX-${randStr(12, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789")}`;
}

function generateBKDContent(seedName) {
  const owners = new Set();
  const users = new Set();
  const entries = [];

  for (let i = 0; i < 8; i++) {
    let owner;
    do owner = `${rand(names)}-${randStr(3, "ABCDEFGHIJKLMNOPQRSTUVWXYZ")}`;
    while (owners.has(owner));
    owners.add(owner);

    let usedBy;
    do usedBy = `${rand(names)}-${randStr(3, "ABCDEFGHIJKLMNOPQRSTUVWXYZ")}`;
    while (users.has(usedBy));
    users.add(usedBy);

    entries.push({
      account: generateAccount(),
      owner,
      usedBy,
      tier: rand(["standard", "gold", "emerald"]),
      region: rand(["NA", "EU", "APAC", "LATAM"])
    });
  }

  return JSON.stringify({
    bkd: `${seedName}-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    entries
  }, null, 2);
}

function downloadFile(name, content) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function openModal(title, placeholder) {
  modalTitle.textContent = title;
  modalInput.placeholder = placeholder;
  modalInput.value = "";
  modal.classList.remove("hidden");

  return new Promise((resolve) => {
    modalResolver = resolve;
  });
}

modalConfirm.addEventListener("click", () => {
  if (modalResolver) modalResolver(modalInput.value.trim());
  modal.classList.add("hidden");
});

modalCancel.addEventListener("click", () => {
  if (modalResolver) modalResolver(null);
  modal.classList.add("hidden");
});

submitAccess.addEventListener("click", async () => {
  const key = accessInput.value.trim();
  if (key !== ACCESS_KEY) {
    accessError.classList.remove("hidden");
    return;
  }
  accessError.classList.add("hidden");
  accessOverlay.classList.add("hidden");

  loadingOverlay.classList.remove("hidden");
  loadingTitle.textContent = "Loading...";
  loadingText.textContent = "Preparing secure environment...";
  await new Promise((r) => setTimeout(r, 1800));

  loadingTitle.textContent = "Success";
  loadingText.textContent = "Access granted.";
  await new Promise((r) => setTimeout(r, 2000));

  loadingOverlay.classList.add("hidden");
  app.classList.remove("hidden");
  document.body.style.transition = "opacity 450ms ease";

  startTime = Date.now();
  runtimeTimer = setInterval(updateRuntime, 1000);
  updateRuntime();
});

for (const tab of document.querySelectorAll(".tab")) {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
}

document.getElementById("startGeneration").addEventListener("click", () => {
  if (generatorTimer) return;
  generatedCount = 0;
  output.textContent = "Auto-generation started (1 account per minute, up to 20).";

  generateAccount();
  generatedCount++;

  generatorTimer = setInterval(() => {
    if (generatedCount >= 20) {
      clearInterval(generatorTimer);
      generatorTimer = null;
      output.textContent += "\nCompleted: 20 accounts generated in simulation window.";
      return;
    }
    generateAccount();
    generatedCount++;
  }, 60_000);
});

document.getElementById("generateUnlimited").addEventListener("click", () => {
  const key = generateVGXKey();
  output.textContent = `Unlimited VGX KEY generated:\n${key}`;
});

document.getElementById("generateLimited").addEventListener("click", async () => {
  const value = await openModal("Limited VGX Key Generator", "Enter accounts (one per line)...");
  if (!value) return;
  const lines = value.split(/\n+/).map((v) => v.trim()).filter(Boolean);
  if (!lines.length) {
    output.textContent = "No accounts entered.";
    return;
  }

  const mapped = lines.map((acc) => `${acc} -> ${generateVGXKey()}`);
  output.textContent = `Limited VGX KEY results:\n${mapped.join("\n")}`;
});

function handleBKDButton(seed) {
  const content = generateBKDContent(seed);
  const fileName = `${seed}_${Date.now()}.bkd.json`;
  downloadFile(fileName, content);
  output.textContent = `BKD generated and downloaded: ${fileName}`;
}

document.getElementById("generateBKD1").addEventListener("click", () => handleBKDButton("BKD_A"));
document.getElementById("generateBKD2").addEventListener("click", () => handleBKDButton("BKD_B"));

document.getElementById("pasteProxy").addEventListener("click", async () => {
  const proxy = await openModal("Paste Proxy", "Enter proxy key...");
  if (proxy === null) return;
  output.textContent = proxy ? `Proxy key stored (session only): ${proxy}` : "No proxy key entered.";
});
