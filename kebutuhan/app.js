// ==========================================
// RAFZVELTY — MAIN APPLICATION
// Version 2.0
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
    CHAT_AI_URL: "https://rafzai-web.pages.dev/",
    MUSIC_VOLUME: 0.35,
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
const backgroundMusic = document.getElementById("bgMusic");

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

    // Mendukung kedua nama class CSS
    scrim.classList.toggle("show", open);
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


// Buka / tutup menu

if (menuToggle && menuPanel && scrim) {

    menuToggle.addEventListener("click", () => {

        const isOpen =
            menuPanel.classList.contains("open");

        setMenu(!isOpen);

    });


    // Tutup ketika scrim diklik

    scrim.addEventListener("click", () => {

        setMenu(false);

    });


    // Tutup menggunakan tombol Escape

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            setMenu(false);

        }

    });


    // Tutup ketika link navigasi diklik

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
// RAFZ AI MENU LINK
// ==========================================

if (menuChat) {

    menuChat.addEventListener("click", () => {

        setMenu(false);

    });

}


// ==========================================
// SWIPE CONTROL
// ==========================================

if (swipeControl) {

    const knob = swipeControl.querySelector(
        ".swipe-track"
    );

    if (knob) {

        let startX = 0;
        let currentOffset = 0;

        let dragging = false;
        let completed = false;

        let direction = 1;


        // Menentukan arah swipe berdasarkan posisi knob

        function getDirection() {

            const style = window.getComputedStyle(knob);

            if (style.right !== "auto") {
                return -1;
            }

            return 1;

        }


        // Menghitung jarak maksimum

        function getMaxOffset() {

            return Math.max(
                0,
                swipeControl.clientWidth -
                knob.offsetWidth - 14
            );

        }


        // Mulai swipe

        function startSwipe(event) {

            if (completed) return;

            if (
                event.pointerType === "mouse" &&
                event.button !== 0
            ) {
                return;
            }

            dragging = true;

            startX = event.clientX;

            currentOffset = 0;

            direction = getDirection();

            swipeControl.classList.add("dragging");

            try {

                swipeControl.setPointerCapture(
                    event.pointerId
                );

            } catch (error) {}

        }


        // Gerakan swipe

        function moveSwipe(event) {

            if (!dragging) return;

            const max = getMaxOffset();

            const distance =
                (event.clientX - startX) * direction;

            currentOffset = Math.max(
                0,
                Math.min(max, distance)
            );

            knob.style.transform =
                `translateX(${currentOffset * direction}px)`;

        }


        // Selesaikan swipe

        function endSwipe() {

            if (!dragging) return;

            dragging = false;

            swipeControl.classList.remove("dragging");

            const max = getMaxOffset();

            if (
                max > 0 &&
                currentOffset >= max * CONFIG.SWIPE_THRESHOLD
            ) {

                completed = true;

                knob.style.transform =
                    `translateX(${max * direction}px)`;

                swipeControl.classList.add("done");

                setTimeout(() => {

                    openChat();

                }, CONFIG.SWIPE_ANIMATION);

            } else {

                currentOffset = 0;

                knob.style.transform = "translateX(0)";

            }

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
            endSwipe
        );


        // Dukungan keyboard

        swipeControl.addEventListener("keydown", (event) => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                openChat();

            }

        });

    }

}


// ==========================================
// BACKGROUND MUSIC
// ==========================================

(function initBackgroundMusic() {

    const music = backgroundMusic;

    if (!music) return;

    music.loop = true;

    music.volume = CONFIG.MUSIC_VOLUME;

    music.preload = "auto";


    let musicStarted = false;


    // Memulai musik

    function playMusic() {

        if (musicStarted && !music.paused) {
            return;
        }

        const promise = music.play();

        if (promise !== undefined) {

            promise.then(() => {

                musicStarted = true;

                removeMusicListeners();

            }).catch(() => {

                // Autoplay mungkin diblokir browser.
                // Musik akan dicoba kembali setelah interaksi.

            });

        }

    }


    // Hapus listener setelah musik berhasil diputar

    function removeMusicListeners() {

        document.removeEventListener(
            "pointerdown",
            playMusic
        );

        document.removeEventListener(
            "touchstart",
            playMusic
        );

        document.removeEventListener(
            "keydown",
            playMusic
        );

    }


    // Percobaan autoplay ketika website dibuka

    playMusic();


    // Percobaan ulang setelah interaksi pertama

    document.addEventListener(
        "pointerdown",
        playMusic
    );

    document.addEventListener(
        "touchstart",
        playMusic
    );

    document.addEventListener(
        "keydown",
        playMusic
    );


    // Coba melanjutkan musik ketika halaman aktif kembali

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.visibilityState === "visible" &&
                music.paused
            ) {

                playMusic();

            }

        }
    );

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

    video.setAttribute("muted", "");

    video.setAttribute("autoplay", "");

    video.setAttribute("loop", "");

    video.setAttribute("playsinline", "");


    // Jalankan video

    function playBackgroundVideo() {

        if (video.paused) {

            video.play().catch(() => {

                // Browser mungkin menunda pemutaran video.

            });

        }

    }


    playBackgroundVideo();


    // Coba kembali ketika halaman aktif

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.visibilityState === "visible"
            ) {

                playBackgroundVideo();

            }

        }
    );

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