
class SnowEffect {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.flakes = [];
        this.running = false;
        this.frame = null;

        this.resize();

        window.addEventListener("resize", () => {
            this.resize();
            this.createFlakes();
        });

        this.createFlakes();
    }

    resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width * ratio;
        this.canvas.height = this.height * ratio;

        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    createFlakes() {
        const count = Math.min(
            150,
            Math.floor((this.width * this.height) / 7000)
        );

        this.flakes = [];

        for (let i = 0; i < count; i++) {
            this.flakes.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                radius: Math.random() * 2.2 + 0.5,
                speed: Math.random() * 0.8 + 0.35,
                drift: Math.random() * 0.5 - 0.25,
                opacity: Math.random() * 0.6 + 0.3
            });
        }
    }

    start() {
        if (this.running) return;

        this.running = true;
        this.animate();
    }

    stop() {
        this.running = false;

        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }

        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    animate() {
        if (!this.running) return;

        this.ctx.clearRect(0, 0, this.width, this.height);

        for (const flake of this.flakes) {
            flake.y += flake.speed;
            flake.x += flake.drift;

            if (flake.y > this.height + 5) {
                flake.y = -5;
                flake.x = Math.random() * this.width;
            }

            if (flake.x > this.width + 5) flake.x = -5;
            if (flake.x < -5) flake.x = this.width + 5;

            this.ctx.beginPath();

            this.ctx.arc(
                flake.x,
                flake.y,
                flake.radius,
                0,
                Math.PI * 2
            );

            this.ctx.fillStyle =
                `rgba(255,255,255,${flake.opacity})`;

            this.ctx.fill();
        }

        this.frame = requestAnimationFrame(() => this.animate());
    }
}


class Fireworks {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.particles = [];
        this.running = false;
        this.frame = null;

        this.resize();

        window.addEventListener("resize", () => this.resize());
    }

    resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width * ratio;
        this.canvas.height = this.height * ratio;

        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    start() {
        if (this.running) return;

        this.running = true;
        this.animate();
    }

    stop() {
        this.running = false;

        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
            this.frame = null;
        }

        this.particles = [];

        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    burst(x, y, color = "#e9c47c") {
        const count = 48;

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = Math.random() * 3.2 + 1.2;

            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                decay: Math.random() * 0.012 + 0.009,
                radius: Math.random() * 2 + 0.8,
                color
            });
        }

        if (this.particles.length > 900) {
            this.particles.splice(
                0,
                this.particles.length - 900
            );
        }
    }

    animate() {
        if (!this.running) return;

        this.ctx.clearRect(0, 0, this.width, this.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.x += p.vx;
            p.y += p.vy;

            p.vy += 0.025;
            p.vx *= 0.99;
            p.vy *= 0.99;

            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.globalAlpha = p.alpha;

            this.ctx.beginPath();

            this.ctx.arc(
                p.x,
                p.y,
                p.radius,
                0,
                Math.PI * 2
            );

            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = p.color;

            this.ctx.fill();
        }

        this.ctx.globalAlpha = 1;
        this.ctx.shadowBlur = 0;

        this.frame = requestAnimationFrame(() => this.animate());
    }
}


window.ChristmasEffects = {
    SnowEffect,
    Fireworks
};
