// ==========================================
// RAFZVELTY — MAIN APPLICATION
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const CHAT_AI_URL = "https://rafzai-web.pages.dev/";

// ==========================================
// DOM ELEMENTS
// ==========================================

const toggle = document.getElementById("menuToggle");
const panel = document.getElementById("menuPanel");
const scrim = document.getElementById("scrim");

const menuChat = document.getElementById("menuChat");
const toast = document.getElementById("toast");

// ==========================================
// MENU SYSTEM
// ==========================================

function setMenu(open) {
if (!toggle || !panel || !scrim) return;

toggle.classList.toggle("active", open);
panel.classList.toggle("open", open);
scrim.classList.toggle("active", open);

toggle.setAttribute("aria-expanded", String(open));
panel.setAttribute("aria-hidden", String(!open));

document.body.classList.toggle("menu-open", open);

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

panel.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
        setMenu(false);
    });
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
}, 3000);

}

// ==========================================
// OPEN RAFZ AI
// ==========================================

function openChat() {
if (!CHAT_AI_URL) {
showToast("RAFZ AI belum tersedia.");
return;
}

window.location.href = CHAT_AI_URL;

}

if (menuChat) {
menuChat.addEventListener("click", (event) => {
event.preventDefault();

    setMenu(false);
    openChat();
});

}

// ==========================================
// SWIPE TO OPEN RAFZ AI
// Swipe direction: RIGHT TO LEFT
// ==========================================

const slider = document.getElementById("swipeControl");

if (slider) {
const knob = slider.querySelector(".swipe-track");

if (knob) {
    let startX = 0;
    let offset = 0;
    let dragging = false;
    let completed = false;

    function getMaxOffset() {
        return Math.max(
            0,
            slider.clientWidth - knob.offsetWidth - 14
        );
    }

    function begin(event) {
        if (completed) return;

        dragging = true;
        startX = event.clientX;
        offset = 0;

        slider.classList.add("dragging");

        if (slider.setPointerCapture) {
            slider.setPointerCapture(event.pointerId);
        }
    }

    function move(event) {
        if (!dragging) return;

        const max = getMaxOffset();

        offset = Math.max(
            -max,
            Math.min(0, event.clientX - startX)
        );

        knob.style.transform = `translateX(${offset}px)`;
    }

    function end() {
        if (!dragging) return;

        dragging = false;
        slider.classList.remove("dragging");

        const max = getMaxOffset();

        if (max > 0 && Math.abs(offset) >= max * 0.72) {
            completed = true;

            knob.style.transform = `translateX(${-max}px)`;
            slider.classList.add("done");

            setTimeout(openChat, 180);
        } else {
            knob.style.transform = "translateX(0)";
        }
    }

    slider.addEventListener("pointerdown", begin);
    slider.addEventListener("pointermove", move);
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
// HIDDEN BACKGROUND MUSIC
// ==========================================

(function backgroundMusic() {
const music = document.getElementById("bgMusic");

if (!music) return;

music.loop = true;
music.volume = 0.35;
music.muted = false;
music.preload = "auto";

let isPlaying = false;

function removeListeners() {
    document.removeEventListener("click", startMusic);
    document.removeEventListener("touchstart", startMusic);
    document.removeEventListener("keydown", startMusic);
}

function startMusic() {
    if (isPlaying) return;

    music.play()
        .then(() => {
            isPlaying = true;
            removeListeners();
        })
        .catch(() => {
            // Autoplay diblokir browser.
            // Coba kembali setelah interaksi pengguna.
        });
}

// Coba autoplay saat halaman dibuka.
startMusic();

// Fallback tanpa tombol dan tanpa notifikasi website.
document.addEventListener("click", startMusic);
document.addEventListener("touchstart", startMusic);
document.addEventListener("keydown", startMusic);

})();

// ==========================================
// BACKGROUND VIDEO
// ==========================================

const backgroundVideo = document.getElementById("backgroundVideo");

if (backgroundVideo) {
backgroundVideo.muted = true;
backgroundVideo.loop = true;
backgroundVideo.playsInline = true;

backgroundVideo.play().catch(() => {
    // Mengikuti kebijakan autoplay browser.
});

}

// ==========================================
// RAFZVELTY BRANDING
// ==========================================

console.log(
"%c RAFZVELTY ",
"background:#071c2b;color:#55d6ff;padding:8px 16px;font-weight:bold;border-radius:6px;"
);

console.log("Build Ideas. Create Solutions.");