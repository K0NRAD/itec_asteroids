export class SoundManager {
    constructor() {
        this._unlocked = false;
        this._pendingLoops = new Set();

        const unlock = () => {
            if (this._unlocked) return;
            this._unlocked = true;
            window.removeEventListener('keydown', unlock);
            window.removeEventListener('mousedown', unlock);
            this._pendingLoops.forEach(name => this.playLoop(name));
            this._pendingLoops.clear();
        };
        window.addEventListener('keydown', unlock);
        window.addEventListener('mousedown', unlock);
        window._unlockAudio = unlock;

        this.sounds = {
            fire:       this._load('fire.mp3'),
            thrust:     this._load('thrust.mp3'),
            bangSmall:  this._load('bangSmall.mp3'),
            bangMedium: this._load('bangMedium.mp3'),
            bangLarge:  this._load('bangLarge.mp3'),
            damage:     this._load('damage.mp3'),
            gameover:    this._load('gameover.mp3'),
            menuMusic:   this._load('menuMelody.mp3'),
            gameMusic:   this._load('gamePlayMelodie.mp3'),
        };
        this.sounds.thrust.loop    = true;
        this.sounds.menuMusic.loop = true;
        this.sounds.gameMusic.loop = true;

        this.setVolume('thrust', 0.3);
        this.setVolume('fire', 0.5);
        this.setVolume('bangSmall', 0.3);
        this.setVolume('bangMedium', 0.3);
        this.setVolume('bangLarge', 0.3);
        this.setVolume('damage', 0.5);
        this.setVolume('gameover', 1.0);
        this.setVolume('menuMusic', 0.4);
        this.setVolume('gameMusic', 0.4);
    }

    _load(filename) {
        const url = new URL(`../../assets/sounds/${filename}`, import.meta.url).href;
        const audio = new Audio(url);
        audio.preload = 'auto';
        return audio;
    }

    setVolume(name, volume) {
        const sound = this.sounds[name];
        if (!sound) return;
        sound.volume = volume;
    }

    play(name) {
        const sound = this.sounds[name];
        if (!sound) return;
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }

    playLoop(name) {
        const sound = this.sounds[name];
        if (!sound || !sound.paused) return;
        if (!this._unlocked) {
            this._pendingLoops.add(name);
            return;
        }
        sound.play().catch(() => {});
    }

    stopLoop(name) {
        const sound = this.sounds[name];
        if (!sound) return;
        sound.pause();
        sound.currentTime = 0;
    }
}
