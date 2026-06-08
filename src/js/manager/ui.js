export class GameUI {
    constructor(width, height) {
        this.width  = width;
        this.height = height;

        this.score     = 0;
        this.lives     = 3;
        this.fontSize  = 20;

        this.highScore = 0;
        try {
            if (window.localStorage) {
                this.highScore = localStorage.getItem('asteroids_highscore') || 0;
            }
        } catch (e) {
            console.warn('LocalStorage nicht verfügbar', e);
        }
    }

    resize(width, height) {
        this.width  = width;
        this.height = height;
    }

    addScore(points) {
        this.score += points;
        if (this.score <= this.highScore) return;
        this.highScore = this.score;
        try {
            if (window.localStorage) {
                localStorage.setItem('asteroids_highscore', this.highScore);
            }
        } catch (e) {}
    }

    formatTime(totalSeconds) {
        const rounded = Math.floor(totalSeconds);
        const minutes = Math.floor(rounded / 60);
        const seconds = rounded % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    draw(ctx, activeWeapon = 'Laser', currentTime) {
        ctx.save();
        ctx.font         = `${this.fontSize}px "Courier New", Courier, monospace`;
        ctx.textBaseline = 'top';

        ctx.textAlign  = 'left';
        ctx.fillStyle  = '#FFD700';
        ctx.fillText(`HIGHSCORE: ${this.highScore}`, 20, 20);

        ctx.textAlign  = 'center';
        ctx.shadowBlur  = 15;
        ctx.shadowColor = '#00FFFF';
        ctx.fillStyle   = 'white';
        ctx.font        = "bold 30px 'Courier New', monospace";
        ctx.fillText(`${this.score}`, this.width / 2, 15);

        ctx.shadowBlur = 0;
        ctx.font       = `${this.fontSize}px "Courier New", Courier, monospace`;

        this._drawLives(ctx);

        ctx.textBaseline = 'bottom';

        ctx.fillStyle = 'lime';
        ctx.textAlign = 'left';
        ctx.fillText(`WEAPON: ${activeWeapon}`, 20, this.height - 20);

        ctx.fillStyle = 'white';
        ctx.textAlign = 'right';
        ctx.fillText(`TIME: ${this.formatTime(currentTime)}`, this.width - 20, this.height - 20);

        ctx.restore();
    }

    _drawLives(ctx) {
        const startX = this.width - 30;
        const startY = 30;
        const size   = 12;

        ctx.strokeStyle = 'white';
        ctx.lineWidth   = 2;

        for (let i = 0; i < this.lives; i++) {
            const x = startX - (i * 35);
            ctx.beginPath();
            ctx.moveTo(x, startY - size);
            ctx.lineTo(x - size * 0.8, startY + size);
            ctx.lineTo(x + size * 0.8, startY + size);
            ctx.closePath();
            ctx.stroke();
        }
    }
}
