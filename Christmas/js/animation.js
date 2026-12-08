
class ChristmasAnimation {
    constructor({ snow, fireworks }) {
        this.duration = 30000;
        this.sceneDuration = 5000;

        this.stage = document.getElementById("animation-stage");

        this.scenes = Array.from(
            document.querySelectorAll(".scene")
        );

        this.progressBar = document.getElementById("progress-bar");
        this.elapsedTime = document.getElementById("elapsed-time");

        this.snow = snow;
        this.fireworks = fireworks;

        this.startTime = 0;
        this.elapsed = 0;

        this.running = false;
        this.paused = false;
        this.completed = false;

        this.frame = null;
        this.fireworkTimer = null;

        this.currentScene = -1;

        this.reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
    }

    start() {
        this.reset();

        this.running = true;
        this.completed = false;

        this.stage.classList.add("active");

        this.startTime = performance.now();

        this.snow.start();

        this.update();
    }

    reset() {
        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }

        this.stopFireworkTimer();

        this.running = false;
        this.paused = false;
        this.completed = false;

        this.elapsed = 0;
        this.currentScene = -1;

        this.scenes.forEach(scene => {
            scene.classList.remove("active");
        });

        this.progressBar.style.width = "0%";
        this.elapsedTime.textContent = "00:00";

        this.fireworks.stop();
        this.snow.stop();
    }

    update() {
        if (!this.running || this.paused) return;

        this.elapsed = performance.now() - this.startTime;

        if (this.elapsed >= this.duration) {
            this.finish();
            return;
        }

        const progress = (this.elapsed / this.duration) * 100;

        this.progressBar.style.width = `${progress}%`;

        this.updateTimer();
        this.updateScene();

        this.frame = requestAnimationFrame(() => this.update());
    }

    updateTimer() {
        const seconds = Math.floor(this.elapsed / 1000);

        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        this.elapsedTime.textContent =
            `${String(minutes).padStart(2, "0")}:` +
            `${String(remaining).padStart(2, "0")}`;
    }

    updateScene() {
        const index = Math.min(
            Math.floor(this.elapsed / this.sceneDuration),
            this.scenes.length - 1
        );

        if (index === this.currentScene) return;

        this.currentScene = index;

        this.scenes.forEach((scene, i) => {
            scene.classList.toggle("active", i === index);
        });

        this.handleSceneEffects(index);
    }

    handleSceneEffects(index) {
        this.stopFireworkTimer();
        this.fireworks.stop();

        if (index === 4 && !this.reducedMotion) {
            this.fireworks.start();
            this.launchFireworks();
        }
    }

    launchFireworks() {
        const colors = [
            "#e9c47c",
            "#fff0c4",
            "#d66b69",
            "#7ec8b1",
            "#ffffff"
        ];

        const launch = () => {
            if (
                !this.running ||
                this.paused ||
                this.currentScene !== 4
            ) {
                return;
            }

            const x = Math.random() * window.innerWidth * 0.8
                + window.innerWidth * 0.1;

            const y = Math.random() * window.innerHeight * 0.4
                + window.innerHeight * 0.1;

            const color = colors[
                Math.floor(Math.random() * colors.length)
            ];

            this.fireworks.burst(x, y, color);
        };

        launch();

        this.fireworkTimer = setInterval(launch, 850);
    }

    stopFireworkTimer() {
        if (this.fireworkTimer !== null) {
            clearInterval(this.fireworkTimer);
            this.fireworkTimer = null;
        }
    }

    pause() {
        if (!this.running || this.paused) return;

        this.paused = true;

        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }

        this.stopFireworkTimer();
        this.fireworks.stop();
    }

    resume() {
        if (!this.running || !this.paused) return;

        this.paused = false;

        this.startTime = performance.now() - this.elapsed;

        if (this.currentScene === 4 && !this.reducedMotion) {
            this.fireworks.start();
            this.launchFireworks();
        }

        this.update();
    }

    finish() {
        this.running = false;
        this.paused = false;
        this.completed = true;

        this.elapsed = this.duration;

        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }

        this.stopFireworkTimer();

        this.progressBar.style.width = "100%";
        this.elapsedTime.textContent = "00:30";

        this.scenes.forEach((scene, index) => {
            scene.classList.toggle(
                "active",
                index === this.scenes.length - 1
            );
        });

        this.currentScene = this.scenes.length - 1;

        this.fireworks.stop();
    }
}


window.ChristmasAnimation = ChristmasAnimation;
