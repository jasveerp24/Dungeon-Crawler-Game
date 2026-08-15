// player.js
// Player class (state + movement) plus raw keyboard input tracking, kept
// together since keysPressed only exists to drive Player.updateMovement.

import { isCollidingWithWall } from "./collision.js";

const PLAYER_SPEED = 3; // tiles per second
const PLAYER_RADIUS = 0.3; // matches the visible character's half-width
const SPEED_BOOST_MULTIPLIER = 1.7; // faster than a monster's alert-state speed (monster.speed * 1.3)

// tracks which keys are currently held, written by initInput, read every frame
const keysPressed = {};

// starts listening for keydown/keyup, call once when the game starts
function initInput() {
    window.addEventListener("keydown", (event) => {
        keysPressed[event.key] = true;
    });

    window.addEventListener("keyup", (event) => {
        keysPressed[event.key] = false;
    });
}

// represents the player character: position, lives, keys collected, and
// the movement logic that reads keysPressed and steps around the grid
class Player {
    constructor(startX, startY) {
        this.x = startX;
        this.y = startY;
        this.lives = 3;
        this.keysCollected = 0;
        this.isSpeedBoosted = false;
    }

    // reads which movement keys are held and moves the player accordingly, one frame at a time
    updateMovement(keysPressed, grid) {
        let currentSpeed = PLAYER_SPEED;
        if (this.isSpeedBoosted) {
            currentSpeed = PLAYER_SPEED * SPEED_BOOST_MULTIPLIER;
        }

        const step = currentSpeed / 60;
        let moveX = 0;
        let moveY = 0;

        if (keysPressed["ArrowUp"] || keysPressed["w"]) {
            moveY = moveY - step;
        }
        if (keysPressed["ArrowDown"] || keysPressed["s"]) {
            moveY = moveY + step;
        }
        if (keysPressed["ArrowLeft"] || keysPressed["a"]) {
            moveX = moveX - step;
        }
        if (keysPressed["ArrowRight"] || keysPressed["d"]) {
            moveX = moveX + step;
        }

        const originalX = this.x;
        const originalY = this.y;

        // apply and check x movement on its own
        const newX = this.x + moveX;
        if (!isCollidingWithWall(newX, this.y, grid, PLAYER_RADIUS)) {
            this.x = newX;
        }

        // apply and check y movement on its own, this is what produces wall-sliding
        const newY = this.y + moveY;
        if (!isCollidingWithWall(this.x, newY, grid, PLAYER_RADIUS)) {
            this.y = newY;
        }

        // safety net, snaps back if both axes somehow still ended up inside a wall
        if (isCollidingWithWall(this.x, this.y, grid, PLAYER_RADIUS)) {
            this.x = originalX;
            this.y = originalY;
        }
    }
}

export { initInput, keysPressed, Player };