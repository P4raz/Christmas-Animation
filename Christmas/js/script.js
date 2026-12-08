
document.addEventListener("DOMContentLoaded", () => {

    const introScreen = document.getElementById("intro-screen");
    const startButton = document.getElementById("start-button");

    const animationStage = document.getElementById("animation-stage");
    const controls = document.getElementById("animation-controls");

    const replayButton = document.getElementById("replay-button");
    const soundButton = document.getElementById("sound-button");

    const snowCanvas = document.getElementById("snow-canvas");
    const effectsCanvas = document.getElementById("effects-canvas");

    const soundIcon = soundButton.querySelector(".sound-icon");

    let soundEnabled = false;
    let audioContext = null;
    let ambientGain = null;

    const snow = new ChristmasEffects.SnowEffect(snowCanvas);
    const fireworks = new ChristmasEffects.Fireworks(effectsCanvas);

    const animation = new ChristmasAnimation({
        snow,
        fireworks
    });


    /* BACKGROUND STARS */

    function createStars() {
        const container = document.getElementById("stars");

        const fragment = document.createDocumentFragment();

        for (let i = 0; i < 100; i++) {
            const star = document.createElement("span");

            star.className = "star";

            star.style.left = `${Math.random() * 100}%`;
            star.style.top = `${Math.random() * 75}%`;

            star.style.animationDelay = `${Math.random() * 4}s`;
            star.style.animationDuration =
                `${2 + Math.random() * 4}s`;

            fragment.appendChild(star);
        }

        container.appendChild(fragment);
    }

    createStars();


    /* AMBIENT SOUND */

    function createAmbientSound() {
        if (audioContext) return;

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        audioContext = new AudioContextClass();

        ambientGain = audioContext.createGain();

        ambientGain.gain.value = 0;

        ambientGain.connect(audioContext.destination);

        const frequencies = [
            130.81,
            164.81,
            196.00
        ];

        frequencies.forEach((frequency, index) => {
            const oscillator = audioContext.createOscillator();

            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            gain.gain.value = index === 0 ? 0.025 : 0.012;

            oscillator.connect(gain);
            gain.connect(ambientGain);

            oscillator.start();
        });
    }


    async function setSoundEnabled(enabled) {
        soundEnabled = enabled;

        if (enabled) {
            createAmbientSound();

            if (audioContext && audioContext.state === "suspended") {
                await audioContext.resume();
            }
        }

        if (ambientGain && audioContext) {
            ambientGain.gain.setTargetAtTime(
                enabled ? 0.5 : 0,
                audioContext.currentTime,
                0.4
            );
        }

        updateSoundButton();
    }


    function updateSoundButton() {
        if (soundEnabled) {
            soundIcon.innerHTML = `
                <svg viewBox="0 0 24 24">
                    <path d="M3 9v6h4l5 4V5L7 9H3z"></path>
                    <path d="M16 9a5 5 0 0 1 0 6"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"></path>
                    <path d="M18.5 6.5a9 9 0 0 1 0 11"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"></path>
                </svg>
            `;

            soundButton.setAttribute("aria-label", "Mute sound");
            soundButton.title = "Mute sound";

        } else {
            soundIcon.innerHTML = `
                <svg viewBox="0 0 24 24">
                    <path d="M3 9v6h4l5 4V5L7 9H3z"></path>
                    <path d="m16 9 5 6m0-6-5 6"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"></path>
                </svg>
            `;

            soundButton.setAttribute("aria-label", "Enable sound");
            soundButton.title = "Enable sound";
        }
    }


    /* START EXPERIENCE */

    function startExperience() {
        introScreen.classList.add("hidden");

        animationStage.classList.add("active");
        controls.classList.add("visible");

        animation.start();
    }


    /* REPLAY EXPERIENCE */

    function replayExperience() {
        animation.reset();

        animationStage.classList.add("active");
        controls.classList.add("visible");

        animation.start();
    }


    /* BUTTON EVENTS */

    startButton.addEventListener("click", startExperience);

    replayButton.addEventListener("click", replayExperience);

    soundButton.addEventListener("click", () => {
        setSoundEnabled(!soundEnabled);
    });


    /* KEYBOARD CONTROLS */

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            if (animation.running && !animation.paused) {
                animation.pause();
            } else if (animation.running && animation.paused) {
                animation.resume();
            }
        }

        if (
            event.code === "Space" &&
            animation.completed
        ) {
            event.preventDefault();
            replayExperience();
        }

    });


    /* INITIAL STATE */

    updateSoundButton();

});
