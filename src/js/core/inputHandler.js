export class InputHandler {
    constructor() {
        this.keys = {};

        this._onKeyDown = (e) => { this.keys[e.code] = true; };
        this._onKeyUp   = (e) => { this.keys[e.code] = false; };

        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup',   this._onKeyUp);
    }

    isDown(code) {
        return !!this.keys[code];
    }

    destroy() {
        window.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('keyup',   this._onKeyUp);
    }
}