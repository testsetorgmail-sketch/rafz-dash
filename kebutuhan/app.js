// ==========================================
// RAFZVELTY — MAIN JAVASCRIPT
// ==========================================

// ==========================================
// CONFIGURATION
// ==========================================

const CHAT_AI_URL = "https://rafzai-web.pages.dev/";

// ==========================================
// MENU ELEMENTS
// ==========================================

const toggle = document.getElementById("menuToggle");
const panel = document.getElementById("menuPanel");
const scrim = document.getElementById("scrim");
const toast = document.getElementById("toast");

// ==========================================
// MENU SYSTEM
// ==========================================

function setMenu(open) {
if (!toggle || !panel || !scrim) return;

toggle.classList.toggle("active", open);
panel.classList.toggle("open", open);
scrim.classList.toggle("show", open);

toggle.setAttribute("aria-expanded", String(open));
panel.setAttribute("aria-hidden", String(!open));
}

if (toggle && panel && scrim) {
toggle.addEventListener("click", () => {
setMenu(!panel.classList.contains("open"));
});

scrim.addEventListener("click", () => {
setMenu(false);
});

document.addEventListener("keydown", (event) => {
if (event.key === "Escape") {
setMenu(false);
}
});
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================

let toastTimer;

function showToast(message) {
if (!toast) return;

toast.textContent = message;
toast.classList.add("show");

clearTimeout(toastTimer);

toastTimer = setTimeout(() => {
toast.classList.remove("show");
}, 3200);
}

// ==========================================
// OPEN RAFZ AI
// ==========================================

function openChat() {
if (!CHAT_AI_URL) {
showToast("Link RAFZ AI belum tersedia.");
return;
}

window.location.href = CHAT_AI_URL;
}

const menuChat = document.getElementById("menuChat");

if (menuChat) {
menuChat.addEventListener("click", (event) => {
event.preventDefault();
setMenu(false);
openChat();
});
}

// ==========================================
// SWIPE CONTROL
// ==========================================

const slider = document.getElementById("swipeControl");

if (slider) {
const knob = slider.querySelector(".swipe-track");

if (knob) {
let startX = 0;
let offset = 0;
let dragging = false;

function getMaxOffset() {
  return Math.max(
    0,
    slider.clientWidth - knob.offsetWidth - 14
  );
}

function begin(x) {
  if (slider.classList.contains("done")) return;

  dragging = true;
  startX = x;
  offset = 0;

  slider.classList.add("dragging");
}

function move(x) {
  if (!dragging) return;

  const max = getMaxOffset();

  offset = Math.max(
    0,
    Math.min(max, x - startX)
  );

  knob.style.transform = `translateX(${offset}px)`;
}

function end() {
  if (!dragging) return;

  dragging = false;
  slider.classList.remove("dragging");

  const max = getMaxOffset();

  if (max > 0 && offset >= max * 0.72) {
    knob.style.transform = `translateX(${max}px)`;
    slider.classList.add("done");

    setTimeout(openChat, 180);
  } else {
    knob.style.transform = "translateX(0)";
  }
}

slider.addEventListener("pointerdown", (event) => {
  begin(event.clientX);

  if (slider.setPointerCapture) {
    slider.setPointerCapture(event.pointerId);
  }
});

slider.addEventListener("pointermove", (event) => {
  move(event.clientX);
});

slider.addEventListener("pointerup", end);
slider.addEventListener("pointercancel", end);

slider.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openChat();
  }
});

}
}

// ==========================================
// BACKGROUND MUSIC SYSTEM
// ==========================================

const bgMusic = document.getElementById("bgMusic");

if (bgMusic) {
bgMusic.loop = true;
bgMusic.volume = 0.35;
bgMusic.preload = "auto";

let musicStarted = false;

function startMusic() {
if (musicStarted) return;

const playPromise = bgMusic.play();

if (playPromise !== undefined) {
  playPromise
    .then(() => {
      musicStarted = true;

      document.removeEventListener("click", startMusic);
      document.removeEventListener("touchstart", startMusic);
      document.removeEventListener("keydown", startMusic);
      document.removeEventListener("scroll", startMusic);
    })
    .catch((error) => {
      console.log("Background music:", error);
    });
}

}

// Mulai musik setelah interaksi pertama pengguna
document.addEventListener("click", startMusic);
document.addEventListener("touchstart", startMusic);
document.addEventListener("keydown", startMusic);
document.addEventListener("scroll", startMusic, { passive: true });

bgMusic.addEventListener("error", () => {
console.error("Gagal memuat music.m4a. Periksa lokasi file.");
});
}

// ==========================================
// RAFZVELTY CONSOLE
// ==========================================

console.log(
"%c RAFZVELTY ",
"background:#071c2b;color:#55d6ff;padding:8px 14px;font-weight:bold;border-radius:6px;"
);

console.log("Build Ideas. Create Solutions.");