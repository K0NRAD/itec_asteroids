import { Ship } from '../GameObjects/ship.js';
import { Asteroid } from '../GameObjects/asteroid.js';
import { Laser } from '../GameObjects/laser.js';
import { PowerUp } from '../GameObjects/powerUp.js';

const POWERUP_DROP_CHANCE = 0.10;

export class CollisionSystem {

    constructor(game, asteroidManager, objects, player) {
        this.game            = game;
        this.asteroidManager = asteroidManager;
        this.objects         = objects;
        this.player          = player;
    }

    checkCollisions() {
        const list = this.objects.getAll();
        for (let i = 0; i < list.length; i++) {
            for (let j = i + 1; j < list.length; j++) {
                this._detect(list[i], list[j]);
            }
        }
    }

    _detect(a, b) {
        if (a.isDestroyed || b.isDestroyed) return;

        const ship  = a instanceof Ship ? a : b instanceof Ship ? b : null;
        const other = ship === a ? b : a;

        if (ship) {
            const hit = ship.getCollisionCircles().some(circle => {
                const dx   = circle.x - other.x;
                const dy   = circle.y - other.y;
                return Math.sqrt(dx * dx + dy * dy) < circle.r + other.collisionRadius;
            });
            if (hit) this._resolve(a, b);
        } else {
            const dx   = a.x - b.x;
            const dy   = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < a.collisionRadius + b.collisionRadius) this._resolve(a, b);
        }
    }

    _resolve(a, b) {
        if (a instanceof Ship && b instanceof Asteroid) return this._handleShipAsteroid(a, b);
        if (b instanceof Ship && a instanceof Asteroid) return this._handleShipAsteroid(b, a);

        if (a instanceof Laser && b instanceof Asteroid) return this._handleLaserAsteroid(a, b);
        if (b instanceof Laser && a instanceof Asteroid) return this._handleLaserAsteroid(b, a);

        if (a instanceof Ship && b instanceof PowerUp) return this._handleShipPowerUp(a, b);
        if (b instanceof Ship && a instanceof PowerUp) return this._handleShipPowerUp(b, a);
    }

    _handleShipPowerUp(ship, powerup) {
        if (ship.activeWeapon === powerup.weaponType) return;
        ship.setWeapon(powerup.weaponType);
        powerup.isDestroyed = true;
    }

    _handleShipAsteroid(ship, asteroid) {
        if (ship.isInvincible) return;
        ship.hitShip();
        ship.triggerInvulnerability?.(2000);
        this.game.sound?.play('damage');
        this.game.led?.onShipDamaged();
        asteroid.isDestroyed = true;
    }

    _handleLaserAsteroid(laser, asteroid) {
        laser.isDestroyed    = true;
        asteroid.isDestroyed = true;

        this.game.ui?.addScore(100);

        const bangMap = { 3: 'bangLarge', 2: 'bangMedium', 1: 'bangSmall' };
        this.game.sound?.play(bangMap[asteroid.size] ?? 'bangSmall');

        if (Math.random() < POWERUP_DROP_CHANCE) {
            this.objects.add(new PowerUp(asteroid.x, asteroid.y, this.player.activeWeapon));
        }

        this.asteroidManager?.spawnFragments(asteroid);
    }
}
