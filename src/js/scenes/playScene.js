import { Scene } from '../core/scene.js';
import { Asteroid } from '../GameObjects/asteroid.js';
import { GameOverScene } from './gameOverScene.js';
import { CollisionSystem } from '../systems/collision.js';
import { InputHandler } from '../core/inputHandler.js';
import { BulletManager } from '../manager/bulletManager.js';
import { AsteroidManager } from '../manager/asteroidsManager.js';
import { Laser } from '../GameObjects/laser.js';
import { StarBackground } from '../manager/background.js';
import { Ship } from '../GameObjects/ship.js';

const LEVEL_TRANSITION_SECONDS  = 3.5;
const EXTRA_LIFE_SCORE_INTERVAL = 10_000;
const INITIAL_WAVE_SIZE         = 5;

export class PlayScene extends Scene {

    constructor(game) {
        super(game);

        this.background = new StarBackground(game.canvas.width, game.canvas.height, false);
        this.input      = new InputHandler();

        this.gameTimer            = 0;
        this.currentWave          = 1;
        this.nextLifeScore        = EXTRA_LIFE_SCORE_INTERVAL;
        this.levelTransitionTimer = 0;
        this.isTransitioningLevel = false;

        this._resetUI();

        this.bulletManager   = new BulletManager(this.objects, game.sound);
        this.asteroidManager = new AsteroidManager(game.canvas.width, game.canvas.height, this.objects, this);

        this.ship = new Ship(game.canvas.width / 2, game.canvas.height / 2);
        this.objects.setPlayer(this.ship);

        this.collisionSystem = new CollisionSystem(game, this.asteroidManager, this.objects, this.ship);

        this.asteroidManager.spawnAsteroids(INITIAL_WAVE_SIZE);
        game.sound?.playLoop('gameMusic');
    }

    _resetUI() {
        if (!this.game.ui) return;
        this.game.ui.score = 0;
        this.game.ui.lives = 3;
    }

    update(deltaTime) {
        this.gameTimer += deltaTime;
        this.background.update(deltaTime);

        this.handlePlayerInput(deltaTime);
        this.objects.update(deltaTime);
        this.objects.getAll().forEach(o => this.screenWrap(o));
        this.collisionSystem.checkCollisions();

        if (this.game.ui) this.game.ui.lives = Math.max(0, this.ship.health);

        this._checkExtraLife();
        if (this._isGameOver()) return;
        this._updateWaveSystem(deltaTime);
    }

    _checkExtraLife() {
        if (!this.game.ui || this.game.ui.score < this.nextLifeScore) return;
        this.ship.health++;
        this.game.led?.triggerEvent('ast_life');
        this.nextLifeScore += EXTRA_LIFE_SCORE_INTERVAL;
    }

    _isGameOver() {
        if (this.ship.health > 0) return false;
        this.game.sound?.stopLoop('thrust');
        this.game.sound?.play('gameover');
        this.game.led?.triggerEvent('ast_gameover');
        this.game.changeScene(new GameOverScene(
            this.game,
            this.game.ui.score,
            this.game.ui.formatTime(this.gameTimer)
        ));
        return true;
    }

    _updateWaveSystem(deltaTime) {
        if (this.objects.getAsteroids().length === 0 && !this.isTransitioningLevel) {
            this._startLevelTransition();
        }

        if (this.isTransitioningLevel) {
            this._tickLevelTransition(deltaTime);
        } else {
            this.asteroidManager.update(deltaTime);
        }
    }

    _startLevelTransition() {
        this.game.led?.triggerEvent('ast_level');
        this.isTransitioningLevel = true;
        this.levelTransitionTimer = LEVEL_TRANSITION_SECONDS;
    }

    _tickLevelTransition(deltaTime) {
        this.levelTransitionTimer -= deltaTime;
        if (this.levelTransitionTimer > 0) return;
        this.isTransitioningLevel = false;
        this.currentWave++;
        this.asteroidManager.spawnAsteroids(INITIAL_WAVE_SIZE + this.currentWave * 2);
    }

    handlePlayerInput(deltaTime) {
        if (this.input.isDown('KeyW') || this.input.isDown('ArrowUp')) {
            this.ship.accelerate(true, deltaTime);
            this.game.sound?.playLoop('thrust');
        } else {
            this.ship.accelerate(false, deltaTime);
            this.game.sound?.stopLoop('thrust');
        }

        if (this.input.isDown('KeyA') || this.input.isDown('ArrowLeft')) this.ship.rotate(1, deltaTime);
        if (this.input.isDown('KeyD') || this.input.isDown('ArrowRight')) this.ship.rotate(-1, deltaTime);
        if (this.input.isDown('Space')) this.bulletManager.fireBullet(this.ship);
    }

    onDestroy() {
        this.game.sound?.stopLoop('thrust');
        this.game.sound?.stopLoop('gameMusic');
        this.input.destroy();
    }

    draw(ctx) {
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);

        this.background.draw(ctx);
        this.objects.draw(ctx);

        if (this.isTransitioningLevel) this._drawWaveCompleteOverlay(ctx);

        this.game.ui?.draw(ctx, this.ship.activeWeapon, this.gameTimer);
    }

    _drawWaveCompleteOverlay(ctx) {
        ctx.save();
        ctx.textAlign = 'center';

        ctx.fillStyle = '#00FFFF';
        ctx.font      = 'bold 30px monospace';
        ctx.fillText(`WELLE ${this.currentWave} ERLEDIGT!`, this.game.canvas.width / 2, this.game.canvas.height / 2 - 50);

        ctx.fillStyle = 'white';
        ctx.font      = '20px monospace';
        ctx.fillText('Nächste Welle startet gleich...', this.game.canvas.width / 2, this.game.canvas.height / 2);

        ctx.restore();
    }

    screenWrap(obj) {
        const w = this.game.canvas.width;
        const h = this.game.canvas.height;

        if (obj instanceof Laser) {
            obj.isDestroyed = obj.x < 0 || obj.x > w || obj.y < 0 || obj.y > h;
            return;
        }

        if (obj.x < -obj.collisionRadius)        obj.x = w + obj.collisionRadius;
        else if (obj.x > w + obj.collisionRadius) obj.x = -obj.collisionRadius;

        if (obj.y < -obj.collisionRadius)        obj.y = h + obj.collisionRadius;
        else if (obj.y > h + obj.collisionRadius) obj.y = -obj.collisionRadius;
    }
}
