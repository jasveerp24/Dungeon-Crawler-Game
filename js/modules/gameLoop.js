// gameLoop.js
// Runs the per-frame update/render cycle and the game-flow events that
// happen along the way: getting caught, completing a level, winning.

import { gameState, loadLevel, respawnPlayer } from "./gameState.js";
import { keysPressed } from "./player.js";
import { isCollidingWithMonster, isCollidingWithItem, isPlayerHidden } from "./collision.js";
import { renderFrame } from "./render.js";
import { calculateLevelScore, updateMultiplier, saveScore } from "./scoring.js";
import { levelConfig } from "./levelConfig.js";
import { updateHUD, showMessageScreen } from "./hud.js";
import { getCurrentUsername } from "../authState.js";
import { playSound } from "./audio.js";
import { runLevelTransition } from "../pageTransition.js";

const INVINCIBILITY_DURATION_MS = 1500;
const BOOSTER_DURATION_MS = 8000;
const BUSH_OVERSTAY_MS = 3500;

// module-scope since it belongs to the loop itself, not to a specific run
let isPaused = false;

// freezes update() during the white level-complete transition, so nothing
// keeps moving on the old level's grid while the next one loads underneath
let isTransitioning = false;

// advances the game one frame: movement, detection, pickups, win/exit check
function update() {
    if (gameState.gameOver || gameState.levelWon || isTransitioning) {
        return;
    }

    gameState.player.updateMovement(keysPressed, gameState.grid);

    gameState.player.isHidden = isPlayerHidden(gameState.player, gameState.hidingSpots);

    // captured before the invisibility booster override below, so this
    // reflects genuine bush hiding only, not the booster
    const isHidingInBush = gameState.player.isHidden;
    trackBushOverstay(isHidingInBush);

    if (gameState.boosterPickup !== null && !gameState.boosterPickup.collected) {
        if (isCollidingWithItem(gameState.player, gameState.boosterPickup, 0.5)) {
            gameState.boosterPickup.collected = true;
            gameState.boosterActiveUntil = Date.now() + BOOSTER_DURATION_MS;
            playSound("pickupChime");
        }
    }

    const boosterActive = Date.now() < gameState.boosterActiveUntil;

    if (boosterActive && gameState.boosterType === "invisibility") {
        // hides the player exactly like a bush does, so every system that
        // already checks isHidden works automatically, no changes needed elsewhere
        gameState.player.isHidden = true;
    }

    if (boosterActive && gameState.boosterType === "speed") {
        gameState.player.isSpeedBoosted = true;
    } else {
        gameState.player.isSpeedBoosted = false;
    }

    let i = 0;
    while (i < gameState.monsters.length) {
        gameState.monsters[i].update(gameState.player, gameState.grid);

        if (gameState.monsters[i].state === "alert") {
            gameState.wasSpottedThisLevel = true;
        }

        // invincibility window plus isHidden both block a fresh catch after respawning
        if (Date.now() > gameState.playerInvincibleUntil && !gameState.player.isHidden) {
            if (isCollidingWithMonster(gameState.player, gameState.monsters[i], 0.5)) {
                handlePlayerCaught();
            }
        }

        i = i + 1;
    }

    let j = 0;
    while (j < gameState.keys.length) {
        if (!gameState.keys[j].collected && isCollidingWithItem(gameState.player, gameState.keys[j], 0.5)) {
            gameState.keys[j].collected = true;
            gameState.player.keysCollected = gameState.player.keysCollected + 1;
            playSound("getKey");
        }
        j = j + 1;
    }

    let l = 0;
    const MAX_LIVES = 5;
    while (l < gameState.extraLives.length) {
        if (!gameState.extraLives[l].collected && isCollidingWithItem(gameState.player, gameState.extraLives[l], 0.5)) {
            gameState.extraLives[l].collected = true;
            if (gameState.player.lives < MAX_LIVES) {
                gameState.player.lives = gameState.player.lives + 1;
            }
            playSound("pickupChime");
        }
        l = l + 1;
    }

    if (gameState.player.keysCollected >= gameState.keysNeeded) {
        const dx = gameState.player.x - gameState.exit.x;
        const dy = gameState.player.y - gameState.exit.y;
        const distanceToExit = Math.sqrt(dx * dx + dy * dy);

        if (distanceToExit < 0.6) {
            handleLevelComplete();
        }
    }

    updateHUD(gameState.score, gameState.player.lives);
}

// times how long the player stays hidden in a bush, penalising overstays
// past BUSH_OVERSTAY_MS at the end-of-level score
function trackBushOverstay(isHidingInBush) {
    if (isHidingInBush) {
        if (gameState.hideStartTime === null) {
            gameState.hideStartTime = Date.now();
            playSound("bushEntry");
        }
    } else {
        if (gameState.hideStartTime !== null) {
            const hideDuration = Date.now() - gameState.hideStartTime;
            if (hideDuration > BUSH_OVERSTAY_MS) {
                gameState.bushOverstayCount = gameState.bushOverstayCount + 1;
            }
            gameState.hideStartTime = null;
        }
    }
}

// falls back to "Player" as a safety net, main.js already blocks starting
// the game at all if nobody is logged in
function getScoreName() {
    const username = getCurrentUsername();
    if (username === null) {
        return "Player";
    } else {
        return username;
    }
}

// runs when a monster catches the player: loses a life, then respawns
// with fresh invincibility, or ends the game if that was the last life
function handlePlayerCaught() {
    playSound("hitSound");
    gameState.multiplier = updateMultiplier(gameState.multiplier, true);
    gameState.player.lives = gameState.player.lives - 1;

    if (gameState.player.lives <= 0) {
        triggerGameOver();
    } else {
        respawnPlayer();
        gameState.playerInvincibleUntil = Date.now() + INVINCIBILITY_DURATION_MS;
    }
}

// banks the score, then plays the white transition and only builds the next
// level (or triggers the win screen) once the screen is fully white
function handleLevelComplete() {
    playSound("doorOpen");

    const secondsTaken = Math.floor((Date.now() - gameState.levelStartTime) / 1000);
    const levelScore = calculateLevelScore(gameState.player.keysCollected, gameState.wasSpottedThisLevel, secondsTaken, gameState.player.lives, gameState.bushOverstayCount, gameState.multiplier);
    gameState.score = gameState.score + levelScore;
    gameState.multiplier = updateMultiplier(gameState.multiplier, false);

    gameState.currentLevelIndex = gameState.currentLevelIndex + 1;

    isTransitioning = true;
    runLevelTransition(function loadNextLevelOrWin() {
        if (gameState.currentLevelIndex < levelConfig.length) {
            loadLevel(gameState.currentLevelIndex);
        } else {
            triggerWin();
        }
        isTransitioning = false;
    });
}

// ends the run: saves the final score and shows the game-over screen
function triggerGameOver() {
    playSound("gameOver");
    gameState.gameOver = true;
    // +1 converts the 0-indexed in-progress level into the 1-indexed "reached" number
    saveScore(getScoreName(), gameState.score, gameState.currentLevelIndex + 1);
    showMessageScreen("Game Over", "Final Score: " + gameState.score);
}

// ends the run: saves the final score and shows the win screen
function triggerWin() {
    playSound("victoryCheer");
    gameState.levelWon = true;
    // no +1 needed here, currentLevelIndex was already incremented past the final level
    saveScore(getScoreName(), gameState.score, gameState.currentLevelIndex);
    showMessageScreen("You Escaped!", "Final Score: " + gameState.score);
}

// flips the paused state, returns the new value so main.js can label the button
function togglePause() {
    isPaused = !isPaused;
    return isPaused;
}

// forces the loop back into a running state, used by restart while paused
function resetPause() {
    isPaused = false;
}

// flips the transition-freeze flag from outside, used by main.js's own
// restart transitions the same way handleLevelComplete uses it internally
function setTransitioning(value) {
    isTransitioning = value;
}

// rendering still runs every frame even while paused, so the screen shows a frozen snapshot
function gameLoop(ctx) {
    if (!isPaused) {
        update();
    }
    renderFrame(ctx, gameState);
    requestAnimationFrame(() => gameLoop(ctx));
}

export { gameLoop, togglePause, resetPause, setTransitioning };