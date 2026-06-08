export class GameObject {
    constructor(x = 0, y = 0, collisionRadius = 10) {
        this.x = x;
        this.y = y;

        this.angle           = 90 / 180 * Math.PI;
        this.rotation        = 0;
        this.collisionRadius = collisionRadius;
        this.isDestroyed     = false;
    }

    update(deltaTime) {}

    draw(canvasContext) {}
}
