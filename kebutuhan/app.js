// ==========================================
// RAFZVELTY — MAIN APPLICATION
// Version 8.1
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
    CHAT_AI_URL: "https://rafzai-web2.pages.dev/",
    SNAPRAFZ_URL: "https://rafzzsnapp.vercel.app/#cara",
    QR_URL: "https://qrcode-sigma-six.vercel.app/#generator",
    RAFZCHAT_URL: "https://chatibg.gaizan918.workers.dev/",
    ALLTUBE_URL: "https://alltube-blond.vercel.app/#/",

    SWIPE_THRESHOLD: 0.72,
    SWIPE_ANIMATION: 180,
    RESET_ANIMATION: 250,
    TOAST_DURATION: 3000
};

// ==========================================
// DOM ELEMENTS
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const menuPanel = document.getElementById("menuPanel");
const scrim = document.getElementById("scrim");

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

if (menuToggle && menuPanel) {

    menuToggle.addEventListener("click", () => {
        setMenu(!menuPanel.classList.contains("open"));
    });

}

if (scrim) {
    scrim.addEventListener("click", () => setMenu(false));
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
});

if (menuPanel) {

    menuPanel.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => setMenu(false));
    });

}

// ==========================================
// TOAST SYSTEM
// ==========================================

let toastTimer;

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
// NAVIGATION FUNCTIONS
// ==========================================

function openChat() {

    showToast("Opening RAFZ AI...");

    window.location.assign(CONFIG.CHAT_AI_URL);

}

function openSnapRafz() {

    showToast("Opening SnapRafz...");

    window.location.assign(CONFIG.SNAPRAFZ_URL);

}

function openQrGenerator() {

    showToast("Opening RafzQrGenerator...");

    window.location.assign(CONFIG.QR_URL);

}

function openRafzChat() {

    showToast("Opening RafzChat...");

    window.location.assign(CONFIG.RAFZCHAT_URL);

}

function openAllTube() {

    showToast("Opening AllTube...");

    window.location.assign(CONFIG.ALLTUBE_URL);

}

// ==========================================
// SWIPE CONTROL REGISTRY
// ==========================================

const swipeControllers = [];

// ==========================================
// UNIVERSAL SWIPE SYSTEM
// ==========================================

function initSwipeControl(options) {

    const { id, destination, label } = options;

    const control = document.getElementById(id);

    if (!control) {
        console.warn(`${label}: Control not found.`);
        return;
    }

    const knob = control.querySelector(".swipe-track");

    if (!knob) {
        console.warn(`${label}: Swipe track not found.`);
        return;
    }

    let startX = 0;
    let currentOffset = 0;
    let maxOffset = 0;

    let dragging = false;
    let completed = false;
    let activePointerId = null;

    let navigationTimer = null;

    control.style.touchAction = "none";
    control.style.userSelect = "none";
    control.style.webkitUserSelect = "none";

    knob.style.willChange = "transform";

    // --------------------------------------
    // CALCULATE DISTANCE
    // --------------------------------------

    function calculateMaxOffset() {

        const controlRect = control.getBoundingClientRect();
        const knobRect = knob.getBoundingClientRect();

        const sideGap = 7;

        maxOffset = Math.max(
            0,
            controlRect.width - knobRect.width - (sideGap * 2)
        );

    }

    // --------------------------------------
    // MOVE KNOB
    // --------------------------------------

    function updatePosition(distance) {

        currentOffset = Math.max(
            0,
            Math.min(maxOffset, distance)
        );

        knob.style.transition = "none";
        knob.style.transform = `translateX(${-currentOffset}px)`;

    }

    // --------------------------------------
    // RESET SWIPE STATE
    // --------------------------------------

    function resetSwipe() {

        clearTimeout(navigationTimer);

        dragging = false;
        completed = false;
        activePointerId = null;
        currentOffset = 0;

        control.classList.remove(
            "dragging",
            "done",
            "completed",
            "active"
        );

        knob.style.transition =
            `transform ${CONFIG.RESET_ANIMATION}ms cubic-bezier(.2,.8,.2,1)`;

        knob.style.transform = "translateX(0px)";

    }

    // --------------------------------------
    // START SWIPE
    // --------------------------------------

    function startSwipe(event) {

        if (completed || dragging) return;

        if (
            event.pointerType === "mouse" &&
            event.button !== 0
        ) return;

        calculateMaxOffset();

        if (maxOffset <= 0) return;

        dragging = true;

        activePointerId = event.pointerId;
        startX = event.clientX;

        currentOffset = 0;

        control.classList.add("dragging");

        try {
            control.setPointerCapture(event.pointerId);
        } catch (error) {}

        event.preventDefault();

    }

    // --------------------------------------
    // MOVE SWIPE
    // --------------------------------------

    function moveSwipe(event) {

        if (!dragging) return;
        if (event.pointerId !== activePointerId) return;

        const distance = startX - event.clientX;

        updatePosition(distance);

        event.preventDefault();

    }

    // --------------------------------------
    // COMPLETE SWIPE
    // --------------------------------------

    function endSwipe(event) {

        if (!dragging) return;

        if (
            event &&
            event.pointerId !== activePointerId
        ) return;

        dragging = false;
        activePointerId = null;

        control.classList.remove("dragging");

        const requiredDistance =
            maxOffset * CONFIG.SWIPE_THRESHOLD;

        if (currentOffset >= requiredDistance) {

            completed = true;

            knob.style.transition =
                `transform ${CONFIG.SWIPE_ANIMATION}ms ease`;

            knob.style.transform =
                `translateX(${-maxOffset}px)`;

            control.classList.add("done");

            showToast(`Opening ${label}...`);

            navigationTimer = setTimeout(() => {
                destination();
            }, CONFIG.SWIPE_ANIMATION);

        } else {

            resetSwipe();

        }

    }

    // --------------------------------------
    // CANCEL SWIPE
    // --------------------------------------

    function cancelSwipe() {

        if (!dragging) return;

        resetSwipe();

    }

    // --------------------------------------
    // POINTER EVENTS
    // --------------------------------------

    control.addEventListener("pointerdown", startSwipe);
    control.addEventListener("pointermove", moveSwipe);
    control.addEventListener("pointerup", endSwipe);
    control.addEventListener("pointercancel", cancelSwipe);

    control.addEventListener("lostpointercapture", () => {

        if (dragging) cancelSwipe();

    });

    // --------------------------------------
    // KEYBOARD SUPPORT
    // --------------------------------------

    control.addEventListener("keydown", event => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            if (completed) return;

            completed = true;

            destination();

        }

    });

    // --------------------------------------
    // RESIZE SUPPORT
    // --------------------------------------

    window.addEventListener("resize", () => {

        if (!dragging) {

            calculateMaxOffset();

            if (!completed) resetSwipe();

        }

    });

    // --------------------------------------
    // REGISTER RESET FUNCTION
    // --------------------------------------

    swipeControllers.push({
        id,
        reset: resetSwipe
    });

    // --------------------------------------
    // INITIALIZE
    // --------------------------------------

    calculateMaxOffset();
    resetSwipe();

    console.log(`${label}: Swipe initialized.`);

}

// ==========================================
// INITIALIZE RAFZ AI
// ==========================================

initSwipeControl({
    id: "swipeControl",
    destination: openChat,
    label: "RAFZ AI"
});

// ==========================================
// INITIALIZE SNAPRAFZ
// ==========================================

initSwipeControl({
    id: "snapSwipeControl",
    destination: openSnapRafz,
    label: "SnapRafz"
});

// ==========================================
// INITIALIZE RAFZ QR GENERATOR
// ==========================================

initSwipeControl({
    id: "qrSwipeControl",
    destination: openQrGenerator,
    label: "RafzQrGenerator"
});

initSwipeControl({
    id: "chatSwipeControl",
    destination: openRafzChat,
    label: "RafzChat"
});

initSwipeControl({
    id: "alltubeSwipeControl",
    destination: openAllTube,
    label: "AllTube"
});

// ==========================================
// RESET ALL SWIPE CONTROLS
// ==========================================

function resetAllSwipeControls() {

    swipeControllers.forEach(controller => {
        controller.reset();
    });

    console.log("All swipe controls have been reset.");

}

// ==========================================
// RESET WHEN RETURNING TO DASHBOARD
// ==========================================

window.addEventListener("pageshow", () => {
    resetAllSwipeControls();
});

document.addEventListener("visibilitychange", () => {

    if (document.visibilityState === "visible") {
        resetAllSwipeControls();
    }

});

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

    function playVideo() {

        if (!video.paused) return;

        video.play().catch(() => {});

    }

    playVideo();

    document.addEventListener("visibilitychange", () => {

        if (document.visibilityState === "visible") {
            playVideo();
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

console.log(
    "%c FIVE TOOLS CONNECTED ",
    "background:#252044;color:#ad91ff;padding:7px 12px;font-weight:bold;border-radius:5px;"
);