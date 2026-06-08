import { GameUI } from '../manager/ui.js';
import { MenuScene } from '../scenes/menuScene.js';
import { SoundManager } from './soundManager.js';
import { LedManager } from './ledManager.js';

const AFK_TIMEOUT_MS = 180_000;

export class Game {
    constructor() {
        this._initCanvas();
        this._initLed();
        this._initInput();

        this.ui    = new GameUI(this.canvas.width, this.canvas.height);
        this.sound = new SoundManager();

        this.currentScene = null;
        this.lastTime     = 0;

        this.changeScene(new MenuScene(this));
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    _initCanvas() {
        this.canvas        = document.getElementById('gameCanvas');
        this.canvasContext = this.canvas.getContext('2d');
        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    _initLed() {
        this.led = new LedManager('ws://localhost:8765', {
            onConnect:    () => this.led.triggerEvent('sys_start_ast'),
            onDisconnect: () => console.warn('[Game] LED-Verbindung verloren.'),
        });
        this.led.connect();
    }

    _initInput() {
        this.lastInputTime = Date.now();
        window.addEventListener('keydown', (e) => this._onKeyDown(e));
        this.canvas.addEventListener('mousedown', (e) => {
            this.lastInputTime = Date.now();
            this.currentScene?.handleInput(e);
        });
    }

    _onKeyDown(e) {
        this.lastInputTime = Date.now();
        if (e.key === 'q' || e.key === 'Q' || e.key === 'Escape') {
            this._quit();
            return;
        }
        this.currentScene?.handleKeyDown?.(e);
    }

    _quit() {
        this.led?.triggerEvent('sys_end');
        try {
            window.pywebview?.api?.quit_game();
        } catch (err) {
            console.error('Pywebview API nicht erreichbar', err);
        }
        window.close();
    }

    resize() {
        this.canvas.width  = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.ui?.resize(this.canvas.width, this.canvas.height);
    }

    changeScene(newScene) {
        this.currentScene?.onDestroy?.();
        this.currentScene = newScene;
    }

    gameLoop(timeStamp = performance.now()) {
        if (this._anyGamepadInput()) this.lastInputTime = Date.now();
        if (this._isAfk()) return;

        const rawDelta  = (timeStamp - this.lastTime) / 1000;
        this.lastTime   = timeStamp;
        const deltaTime = Math.min(rawDelta, 0.1);

        this.canvasContext.fillStyle = 'black';
        this.canvasContext.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.currentScene?.update(deltaTime);
        this.currentScene?.draw(this.canvasContext);

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    _anyGamepadInput() {
        const gamepads = navigator.getGamepads?.() ?? [];
        return Array.from(gamepads).some(gp =>
            gp && (
                gp.buttons.some(b => b.pressed) ||
                gp.axes.some(a => Math.abs(a) > 0.1)
            )
        );
    }

    _isAfk() {
        if (Date.now() - this.lastInputTime <= AFK_TIMEOUT_MS) return false;
        this._quit();
        return true;
    }

    saveHighScore(name, score, timeString) {
        try {
            if (window.pywebview?.api) {
                return window.pywebview.api.save_highscore(name, score, timeString);
            }
            console.warn('Python API nicht gefunden - Browser-Modus?');
        } catch (e) {
            console.error('Fehler bei der Kommunikation mit Python:', e);
        }
        return Promise.resolve();
    }
}

new Game();
