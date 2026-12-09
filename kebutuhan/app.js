// ==========================================
// RAFZVELTY — MAIN APPLICATION
// Version 4.0
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
    CHAT_AI_URL: "https://rafzai-web.pages.dev/",
    SWIPE_THRESHOLD: 0.72,
    SWIPE_ANIMATION: 180,
    TOAST_DURATION: 3000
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

    if (!menuToggle || !menuPanel || !scrim) return;

    menuToggle.classList.toggle("active", open);
    menuPanel.classList.toggle("open", open);
    scrim.classList.toggle("active", open);

    menuToggle.setAttribute("aria-expanded", String(open));
    menuPanel.setAttribute("aria-hidden", String(!open));

    document.body.classList.toggle("menu-open", open);
}

// Toggle menu

if (menuToggle) {

    menuToggle.addEventListener("click", () => {

        const isOpen = menuPanel?.classList.contains("open");

        setMenu(!isOpen);

    });

}

// Close menu

if (scrim) {

    scrim.addEventListener("click", () => {
        setMenu(false);
    });

}

// Close with Escape

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        setMenu(false);
    }

});

// Close after navigation

if (menuPanel) {

    menuPanel.querySelectorAll("a").forEach((link) => {

        link.addEventListener("click", () => {
            setMenu(false);
        });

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
    }, CONFIG.TOAST_DURATION);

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
// SWIPE CONTROL — RAFZ AI
// Swipe RIGHT TO LEFT
// ==========================================

(function initSwipeControl() {

    if (!swipeControl) return;

    const knob = swipeControl.querySelector(".swipe-track");

    if (!knob) {
        console.warn("RAFZVELTY: Swipe knob not found.");
        return;
    }

    let startX = 0;
    let currentOffset = 0;
    let maxOffset = 0;

    let dragging = false;
    let completed = false;

    let activePointerId = null;

    // Mobile touch support
    swipeControl.style.touchAction = "none";
    swipeControl.style.userSelect = "none";
    swipeControl.style.webkitUserSelect = "none";

    knob.style.willChange = "transform";
    knob.style.transition = "transform 0.15s ease";

    // Calculate maximum distance

    function calculateMaxOffset() {

        const controlWidth = swipeControl.getBoundingClientRect().width;
        const knobWidth = knob.getBoundingClientRect().width;

        const style = getComputedStyle(swipeControl);

        const paddingLeft = parseFloat(style.paddingLeft) || 0;
        const paddingRight = parseFloat(style.paddingRight) || 0;

        maxOffset = Math.max(
            0,
            controlWidth - knobWidth - paddingLeft - paddingRight
        );

        return maxOffset;
    }

    // Update knob position

    function updatePosition(distance) {

        currentOffset = Math.max(
            0,
            Math.min(maxOffset, distance)
        );

        knob.style.transition = "none";

        knob.style.transform = `translateX(${-currentOffset}px)`;

    }

    // Reset knob

    function resetSwipe() {

        currentOffset = 0;

        knob.style.transition = "transform 0.25s cubic-bezier(.2,.8,.2,1)";
        knob.style.transform = "translateX(0)";

        swipeControl.classList.remove("dragging");

    }

    // Start swipe

    function startSwipe(event) {

        if (completed || dragging) return;

        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }

        calculateMaxOffset();

        if (maxOffset <= 0) {
            console.warn("RAFZVELTY: Swipe area is too small.");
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

        event.preventDefault();

    }

    // Move swipe

    function moveSwipe(event) {

        if (!dragging) return;

        if (event.pointerId !== activePointerId) return;

        const distance = startX - event.clientX;

        updatePosition(distance);

        event.preventDefault();

    }

    // Finish swipe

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

        const requiredDistance = maxOffset * CONFIG.SWIPE_THRESHOLD;

        if (currentOffset >= requiredDistance) {

            completed = true;

            knob.style.transition = "transform 0.18s ease";
            knob.style.transform = `translateX(${-maxOffset}px)`;

            swipeControl.classList.add("done");

            showToast("Opening RAFZ AI...");

            setTimeout(() => {
                openChat();
            }, CONFIG.SWIPE_ANIMATION);

        } else {

            resetSwipe();

        }

    }

    // Cancel swipe

    function cancelSwipe(event) {

        if (!dragging) return;

        dragging = false;
        activePointerId = null;

        resetSwipe();

    }

    // Pointer events

    swipeControl.addEventListener("pointerdown", startSwipe);

    swipeControl.addEventListener("pointermove", moveSwipe);

    swipeControl.addEventListener("pointerup", endSwipe);

    swipeControl.addEventListener("pointercancel", cancelSwipe);

    // Keyboard support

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

    // Recalculate on screen resize

    window.addEventListener("resize", () => {

        if (!dragging && !completed) {
            calculateMaxOffset();
            resetSwipe();
        }

    });

    calculateMaxOffset();

    console.log("RAFZVELTY: Swipe control initialized.");

})();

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

    function playBackgroundVideo() {

        if (!video.paused) return;

        video.play().catch(() => {
            // Browser may delay autoplay.
        });

    }

    playBackgroundVideo();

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

    console.log("RAFZVELTY initialized successfully.");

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