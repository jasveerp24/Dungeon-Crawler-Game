// monster.js
// Monster class: patrol/alert/search state machine, aware of the player
// through sight only (detection.js), with streak counters to prevent flicker.

import { canSeePlayer } from "./detection.js";
import { playSound } from "./audio.js";

const SEARCH_TIMEOUT = 90; // frames, roughly 1.5 seconds at 60fps
const ARRIVE_DISTANCE = 0.15;
const DETECTION_CONFIRM_FRAMES = 5;
const LOSS_CONFIRM_FRAMES = 15;

// represents one monster: position, patrol route, current AI state, and
// every method needed to update and move it frame by frame
class Monster {
    constructor(startX, startY, patrolRoute, speed, visionRange) {
        this.x = startX;
        this.y = startY;
        this.patrolRoute = patrolRoute;
        this.startX = startX;
        this.startY = startY;
        this.patrolIndex = 0;
        this.speed = speed;
        this.visionRange = visionRange;
        this.state = "patrol";
        this.lastKnownPosition = null;
        this.searchTimer = 0;
        this.facingAngle = 0;
        this.detectionStreak = 0;
        this.lossStreak = 0;
    }

    // a hidden player (bush or invisibility booster) can never be detected
    isPlayerDetected(player, grid) {
        if (player.isHidden) {
            return false;
        }

        return canSeePlayer(this, player, grid, this.visionRange);
    }

    // runs the state machine for one frame: patrol, alert, or search
    update(player, grid) {
        const detected = this.isPlayerDetected(player, grid);

        // counts consecutive detected/undetected frames instead of reacting
        // to a single frame, absorbing flicker at the edge of the vision cone
        if (detected) {
            this.detectionStreak = this.detectionStreak + 1;
            this.lossStreak = 0;
        } else {
            this.lossStreak = this.lossStreak + 1;
            this.detectionStreak = 0;
        }

        if (this.state === "patrol") {
            this.patrolMovement();

            if (this.detectionStreak > DETECTION_CONFIRM_FRAMES) {
                this.state = "alert";
                playSound("monsterAlert");
            }
        } else if (this.state === "alert") {
            this.moveTowardPlayer(player);

            if (this.lossStreak > LOSS_CONFIRM_FRAMES) {
                this.state = "search";
                this.searchTimer = 0;

                if (player.isHidden) {
                    this.lastKnownPosition = { x: this.x, y: this.y };
                } else {
                    this.lastKnownPosition = { x: player.x, y: player.y };
                }
            }
        } else if (this.state === "search") {
            this.moveTowardPosition(this.lastKnownPosition);
            this.searchTimer = this.searchTimer + 1;

            if (this.detectionStreak > DETECTION_CONFIRM_FRAMES) {
                this.state = "alert";
                playSound("monsterAlert");
            } else if (this.searchTimer > SEARCH_TIMEOUT) {
                this.state = "patrol";
            }
        }
    }

    // moves toward the next point on the patrol route, looping back at the end
    patrolMovement() {
        if (this.patrolRoute.length === 0) {
            return;
        }

        const target = this.patrolRoute[this.patrolIndex];
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        this.moveToward(target.x, target.y, this.speed);

        if (distance < ARRIVE_DISTANCE) {
            this.patrolIndex = this.patrolIndex + 1;
            if (this.patrolIndex >= this.patrolRoute.length) {
                this.patrolIndex = 0;
            }
        }
    }

    // moves directly toward the player's current position, faster than patrol speed
    moveTowardPlayer(player) {
        this.moveToward(player.x, player.y, this.speed * 1.3);
    }

    // moves toward a fixed remembered point instead of a moving target, used while searching
    moveTowardPosition(targetPosition) {
        if (targetPosition === null) {
            return;
        }
        this.moveToward(targetPosition.x, targetPosition.y, this.speed);
    }

    // shared low-level movement step used by all three movement methods above
    moveToward(targetX, targetY, speedPerSecond) {
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const step = speedPerSecond / 60;

        if (distance < step || distance === 0) {
            this.x = targetX;
            this.y = targetY;
        } else {
            this.x = this.x + (dx / distance) * step;
            this.y = this.y + (dy / distance) * step;
            this.facingAngle = Math.atan2(dy, dx);
        }
    }
}

export { Monster };