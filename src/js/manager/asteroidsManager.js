import { Asteroid } from "../GameObjects/asteroid.js"

export class AsteroidManager {
    constructor(canvasWidth, canvasHeight, objectList, scene) {
        this.canvasWidth  = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.objectList   = objectList;
        this.scene        = scene;

        this.timeSinceLastSpawnCheck = 0;
        this.spawnInterval           = 10;
    }

    update(deltaTime) {
        this.timeSinceLastSpawnCheck += deltaTime;

        if (this.timeSinceLastSpawnCheck >= this.spawnInterval) {
            this._checkAndTopUp();
            this.timeSinceLastSpawnCheck = 0;
        }
    }

    _checkAndTopUp() {
        const target  = Math.floor(this._targetAsteroidCount(this.scene.gameTimer));
        const current = this.objectList.getAsteroids().length;

        if (current < target) {
            this.spawnAsteroids(target - current);
        }
    }

    _targetAsteroidCount(elapsedSeconds) {
        const growthRate = 0.5;
        const startCount = 5;
        const maxCount   = 40;
        return Math.min(growthRate * elapsedSeconds + startCount, maxCount);
    }

    spawnAsteroids(amount) {
        const centerX     = this.canvasWidth  / 2;
        const centerY     = this.canvasHeight / 2;
        const spawnMargin = 80;

        for (let i = 0; i < amount; i++) {
            const [x, y] = this._randomEdgePosition(spawnMargin);
            this.objectList.add(new Asteroid(x, y, 3, centerX, centerY));
        }
    }

    _randomEdgePosition(margin) {
        switch (Math.floor(Math.random() * 4)) {
            case 0: return [Math.random() * this.canvasWidth,  -margin];
            case 1: return [this.canvasWidth  + margin,        Math.random() * this.canvasHeight];
            case 2: return [Math.random() * this.canvasWidth,  this.canvasHeight + margin];
            default: return [-margin,                          Math.random() * this.canvasHeight];
        }
    }

    spawnFragments(destroyedAsteroid) {
        const eventKey = destroyedAsteroid.size === 1 ? 'ast_small' : 'ast_large';
        this.scene.game.led?.triggerEvent(eventKey);

        const nextSize = destroyedAsteroid.size - 1;
        if (nextSize <= 0) return;

        const count = destroyedAsteroid.size === 3 ? 2 : 3;
        for (let i = 0; i < count; i++) {
            const offset = destroyedAsteroid.baseRadius * 0.5;
            const x = destroyedAsteroid.x + (Math.random() - 0.5) * offset;
            const y = destroyedAsteroid.y + (Math.random() - 0.5) * offset;
            this.objectList.add(new Asteroid(x, y, nextSize));
        }
    }
}
