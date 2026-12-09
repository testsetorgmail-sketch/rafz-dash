// ==========================================
// RAFZVELTY — MAIN APPLICATION
// Version 3.0
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
CHAT_AI_URL: "https://rafzai-web.pages.dev/",
SWIPE_THRESHOLD: 0.72,
SWIPE_ANIMATION: 180
};

// ==========================================
// DOM ELEMENTS
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const menuPanel = document.getElementById("menuPanel");
const scrim = document.getElementById("scrim");

const menuChat = document.getElementById("menuChat");
const swipeControl = document.getElementById("swipeControl");

const backgroundVideo = document.getElementById("backgroundVideo");
const toast = document.getElementById("toast");

// ==========================================
// NAVIGATION MENU
// ==========================================

function setMenu(open) {

if (!menuToggle || !menuPanel || !scrim) {
    return;
}

menuToggle.classList.toggle("active", open);
menuPanel.classList.toggle("open", open);

// Sesuai dengan CSS: .scrim.active
scrim.classList.toggle("active", open);

menuToggle.setAttribute(
    "aria-expanded",
    String(open)
);

menuPanel.setAttribute(
    "aria-hidden",
    String(!open)
);

document.body.classList.toggle(
    "menu-open",
    open
);

}

// Toggle menu

if (menuToggle) {

menuToggle.addEventListener("click", () => {

    const isOpen =
        menuPanel?.classList.contains("open");

    setMenu(!isOpen);

});

}

// Tutup menu melalui scrim

if (scrim) {

scrim.addEventListener("click", () => {
    setMenu(false);
});

}

// Tutup menu dengan Escape

document.addEventListener("keydown", (event) => {

if (event.key === "Escape") {
    setMenu(false);
}

});

// Tutup menu ketika navigasi diklik

if (menuPanel) {

menuPanel.querySelectorAll("a").forEach((link) => {

    link.addEventListener("click", () => {
        setMenu(false);
    });

});

}

// RAFZ AI menu link

if (menuChat) {

menuChat.addEventListener("click", () => {
    setMenu(false);
});

}

// ==========================================
// TOAST SYSTEM
// ==========================================

let toastTimer = null;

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
// RAFZ AI NAVIGATION
// ==========================================

function openChat() {

if (!CONFIG.CHAT_AI_URL) {

    showToast("RAFZ AI belum tersedia.");

    return;
}

window.location.href = CONFIG.CHAT_AI_URL;

}

// ==========================================
// SWIPE CONTROL
// Swipe dari kanan ke kiri
// ==========================================

if (swipeControl) {

const knob = swipeControl.querySelector(".swipe-track");

if (knob) {

    let startX = 0;
    let currentOffset = 0;

    let dragging = false;
    let completed = false;

    let activePointerId = null;


    // Jarak maksimum pergerakan knob

    function getMaxOffset() {

        return Math.max(
            0,
            swipeControl.clientWidth -
            knob.offsetWidth -
            14
        );

    }


    // Mulai swipe

    function startSwipe(event) {

        if (completed || dragging) return;

        if (
            event.pointerType === "mouse" &&
            event.button !== 0
        ) {
            return;
        }

        dragging = true;
        activePointerId = event.pointerId;

        startX = event.clientX;
        currentOffset = 0;

        swipeControl.classList.add("dragging");

        try {
            swipeControl.setPointerCapture(event.pointerId);
        } catch (error) {}

    }


    // Gerakkan knob ke kiri

    function moveSwipe(event) {

        if (!dragging) return;

        if (event.pointerId !== activePointerId) return;

        const max = getMaxOffset();

        const distance = startX - event.clientX;

        currentOffset = Math.max(
            0,
            Math.min(max, distance)
        );

        knob.style.transform =
            `translateX(${-currentOffset}px)`;

    }


    // Selesaikan swipe

    function endSwipe(event) {

        if (!dragging) return;

        if (
            event &&
            event.pointerId !== activePointerId
        ) {
            return;
        }

        dragging = false;
        activePointerId = null;

        swipeControl.classList.remove("dragging");

        const max = getMaxOffset();

        if (
            max > 0 &&
            currentOffset >= max * CONFIG.SWIPE_THRESHOLD
        ) {

            completed = true;

            knob.style.transform =
                `translateX(${-max}px)`;

            swipeControl.classList.add("done");

            setTimeout(() => {
                openChat();
            }, CONFIG.SWIPE_ANIMATION);

        } else {

            currentOffset = 0;

            knob.style.transform = "translateX(0)";

        }

    }


    // Batalkan swipe

    function cancelSwipe(event) {

        if (!dragging) return;

        endSwipe(event);

    }


    // Pointer events

    swipeControl.addEventListener(
        "pointerdown",
        startSwipe
    );

    swipeControl.addEventListener(
        "pointermove",
        moveSwipe
    );

    swipeControl.addEventListener(
        "pointerup",
        endSwipe
    );

    swipeControl.addEventListener(
        "pointercancel",
        cancelSwipe
    );


    // Dukungan keyboard

    swipeControl.addEventListener("keydown", (event) => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            if (!completed) {
                completed = true;
                openChat();
            }

        }

    });

}

}

// ==========================================
// BACKGROUND VIDEO
// ==========================================

(function initBackgroundVideo() {

const video = backgroundVideo;

if (!video) return;

video.autoplay = true;
video.muted = true;
video.loop = true;
video.playsInline = true;

video.setAttribute("autoplay", "");
video.setAttribute("muted", "");
video.setAttribute("loop", "");
video.setAttribute("playsinline", "");


// Jalankan video

function playBackgroundVideo() {

    if (!video.paused) return;

    video.play().catch(() => {
        // Browser mungkin menunda autoplay video.
    });

}


playBackgroundVideo();


// Coba kembali ketika halaman aktif

document.addEventListener("visibilitychange", () => {

    if (document.visibilityState === "visible") {
        playBackgroundVideo();
    }

});

})();

// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

document.body.classList.add("loaded");

console.log("RAFZVELTY initialized.");

});

// ==========================================
// CONSOLE BRANDING
// ==========================================

console.log(
"%c RAFZVELTY ",
"background:#071c2b;color:#55d6ff;padding:10px 18px;font-size:16px;font-weight:bold;border-radius:8px;"
);

console.log(
"%c Build Ideas. Create Solutions. ",
"color:#55d6ff;font-size:12px;"
);