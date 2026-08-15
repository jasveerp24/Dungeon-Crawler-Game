// main.js
// Entry point: checks login, wires up all game page buttons (pause,
// restart, leave, return home) with their confirmations, starts the loop.

import { isLoggedIn } from "../authState.js";
import { loadLevel, restartGame } from "./gameState.js";
import { gameLoop, togglePause, resetPause, setTransitioning } from "./gameLoop.js";
import { initInput } from "./player.js";
import { startAmbience } from "./audio.js";
import { transitionToPage, runLevelTransition } from "../pageTransition.js";

if (!isLoggedIn()) {
    transitionToPage("../index.html");
} else {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    const restartButton = document.getElementById("restartButton");
    const returnHomeButton = document.getElementById("returnHomeButton");
    const pauseButton = document.getElementById("pauseButton");
    const restartGameButton = document.getElementById("restartGameButton");
    const leaveButton = document.getElementById("leaveButton");
    const pausedOverlay = document.getElementById("pausedOverlay");

    const restartConfirmOverlay = document.getElementById("restartConfirmOverlay");
    const restartConfirmYes = document.getElementById("restartConfirmYes");
    const restartConfirmCancel = document.getElementById("restartConfirmCancel");

    const leaveConfirmOverlay = document.getElementById("leaveConfirmOverlay");
    const leaveConfirmYes = document.getElementById("leaveConfirmYes");
    const leaveConfirmCancel = document.getElementById("leaveConfirmCancel");

    const returnHomeConfirmOverlay = document.getElementById("returnHomeConfirmOverlay");
    const returnHomeConfirmYes = document.getElementById("returnHomeConfirmYes");
    const returnHomeConfirmCancel = document.getElementById("returnHomeConfirmCancel");

    initInput();

    // Play Again on the end screen, no confirmation needed since nothing is lost,
    // still gets the white transition since the whole game state resets underneath it
    restartButton.addEventListener("click", function handleRestartButtonClick() {
        setTransitioning(true);
        runLevelTransition(function handleRestartMidpoint() {
            restartGame();
            setTransitioning(false);
        });
    });

    // toggles paused state and flips the button label plus the paused overlay to match
    pauseButton.addEventListener("click", function handlePauseClick() {
        const isPaused = togglePause();
        if (isPaused) {
            pauseButton.textContent = "Resume";
            pausedOverlay.classList.remove("hidden");
        } else {
            pauseButton.textContent = "Pause";
            pausedOverlay.classList.add("hidden");
        }
    });

    // sidebar Restart, opens a confirmation since this happens mid-run and loses progress
    restartGameButton.addEventListener("click", function handleRestartClick() {
        restartConfirmOverlay.classList.remove("hidden");
    });

    // confirmed: hides the modal, then restarts underneath the white transition
    restartConfirmYes.addEventListener("click", function handleRestartConfirmed() {
        restartConfirmOverlay.classList.add("hidden");
        setTransitioning(true);
        runLevelTransition(function handleRestartConfirmedMidpoint() {
            restartGame();
            resetPause();
            pauseButton.textContent = "Pause";
            pausedOverlay.classList.add("hidden");
            setTransitioning(false);
        });
    });

    // cancelled: just closes the modal, nothing else changes
    restartConfirmCancel.addEventListener("click", function handleRestartCancelled() {
        restartConfirmOverlay.classList.add("hidden");
    });

    // sidebar Leave, same reasoning as restart above
    leaveButton.addEventListener("click", function handleLeaveClick() {
        leaveConfirmOverlay.classList.remove("hidden");
    });

    // confirmed: leaves straight for the home page, no white transition needed here
    leaveConfirmYes.addEventListener("click", function handleLeaveConfirmed() {
        transitionToPage("home.html");
    });

    // cancelled: just closes the modal, nothing else changes
    leaveConfirmCancel.addEventListener("click", function handleLeaveCancelled() {
        leaveConfirmOverlay.classList.add("hidden");
    });

    // Return to Home on the end screen, lighter confirmation since the run already ended
    returnHomeButton.addEventListener("click", function handleReturnHomeClick() {
        returnHomeConfirmOverlay.classList.remove("hidden");
    });

    // confirmed: leaves straight for the home page
    returnHomeConfirmYes.addEventListener("click", function handleReturnHomeConfirmed() {
        transitionToPage("home.html");
    });

    // cancelled: just closes the modal, nothing else changes
    returnHomeConfirmCancel.addEventListener("click", function handleReturnHomeCancelled() {
        returnHomeConfirmOverlay.classList.add("hidden");
    });

    loadLevel(0);
    startAmbience();
    gameLoop(ctx);
}