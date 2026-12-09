// ==========================================
// RAFZVELTY — MAIN APPLICATION
// Version 6.0
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
    CHAT_AI_URL: "https://rafzai-web.pages.dev/",
    SNAPRAFZ_URL: "https://rafzzsnapp.vercel.app/#cara",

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

if (menuToggle) {

    menuToggle.addEventListener("click", () => {

        const isOpen = menuPanel.classList.contains("open");

        setMenu(!isOpen);

    });

}

if (scrim) {

    scrim.addEventListener("click", () => {
        setMenu(false);
    });

}

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        setMenu(false);
    }

});

if (menuPanel) {

    menuPanel.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            setMenu(false);
        });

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

// ==========================================
// UNIVERSAL SWIPE SYSTEM
// RIGHT TO LEFT
// RAFZ AI + SNAPRAFZ
// ==========================================

function initSwipeControl(options) {

    const {
        id,
        destination,
        label
    } = options;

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

    // --------------------------------------
    // INITIAL STYLE
    // --------------------------------------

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

        const style = getComputedStyle(control);

        const paddingLeft = parseFloat(style.paddingLeft) || 0;
        const paddingRight = parseFloat(style.paddingRight) || 0;

        maxOffset = Math.max(
            0,
            controlRect.width -
            knobRect.width -
            paddingLeft -
            paddingRight
        );

    }

    // --------------------------------------
    // MOVE KNOB RIGHT TO LEFT
    // --------------------------------------

    function updatePosition(distance) {

        currentOffset = Math.max(
            0,
            Math.min(maxOffset, distance)
        );

        knob.style.transition = "none";

        knob.style.transform =
            `translateX(${-currentOffset}px)`;

    }

    // --------------------------------------
    // RESET
    // --------------------------------------

    function resetSwipe() {

        currentOffset = 0;

        knob.style.transition =
            `transform ${CONFIG.RESET_ANIMATION}ms cubic-bezier(.2,.8,.2,1)`;

        knob.style.transform = "translateX(0)";

        control.classList.remove("dragging");
        control.classList.remove("done");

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

        // RIGHT TO LEFT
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

            // Move knob completely to the left
            knob.style.transition =
                `transform ${CONFIG.SWIPE_ANIMATION}ms ease`;

            knob.style.transform =
                `translateX(${-maxOffset}px)`;

            control.classList.add("done");

            showToast(`Opening ${label}...`);

            setTimeout(() => {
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

        dragging = false;
        activePointerId = null;

        resetSwipe();

    }

    // --------------------------------------
    // POINTER EVENTS
    // --------------------------------------

    control.addEventListener(
        "pointerdown",
        startSwipe
    );

    control.addEventListener(
        "pointermove",
        moveSwipe
    );

    control.addEventListener(
        "pointerup",
        endSwipe
    );

    control.addEventListener(
        "pointercancel",
        cancelSwipe
    );

    control.addEventListener(
        "lostpointercapture",
        cancelSwipe
    );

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

        if (!dragging && !completed) {

            calculateMaxOffset();
            resetSwipe();

        }

    });

    // --------------------------------------
    // INITIALIZE
    // --------------------------------------

    calculateMaxOffset();

    console.log(`${label}: Swipe initialized.`);

}

// ==========================================
// RAFZ AI SWIPE
// RIGHT TO LEFT
// ORIGINAL DESIGN
// ==========================================

initSwipeControl({

    id: "swipeControl",

    destination: openChat,

    label: "RAFZ AI"

});

// ==========================================
// SNAPRAFZ SWIPE
// RIGHT TO LEFT
// GREEN ACCENT
// ==========================================

initSwipeControl({

    id: "snapSwipeControl",

    destination: openSnapRafz,

    label: "SnapRafz"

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

        video.play().catch(() => {
            // Autoplay may be restricted by browser.
        });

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
    "%c TWO TOOLS CONNECTED ",
    "background:#092d35;color:#35e99a;padding:7px 12px;font-weight:bold;border-radius:5px;"
);
// ==========================================
// RESET SWIPE SAAT KEMBALI KE DASHBOARD
// ==========================================

function resetAllSwipeControls() {
const controls = [
"swipeControl",
"snapSwipeControl"
];

controls.forEach(id => {
    const control = document.getElementById(id);
    if (!control) return;

    const track = control.querySelector(".swipe-track");
    const arrow = control.querySelector(".swipe-arrow");

    if (track) {
        track.style.transition = "transform 250ms ease";
        track.style.transform = "translateX(0)";
    }

    if (arrow) {
        arrow.style.transition = "transform 250ms ease";
        arrow.style.transform = "translateX(0)";
    }

    control.classList.remove("completed", "active");
});

}

// Saat dashboard dibuka kembali
window.addEventListener("pageshow", () => {
resetAllSwipeControls();
});

// Saat halaman kembali terlihat
document.addEventListener("visibilitychange", () => {
if (!document.hidden) {
resetAllSwipeControls();
}
});