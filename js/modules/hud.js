// hud.js
// Writes into the DOM's HUD/message elements

// writes the current score and lives into the HUD
function updateHUD(score, lives) {
    document.getElementById("scoreDisplay").textContent = "Score: " + score;
    document.getElementById("livesDisplay").textContent = "Lives: " + lives;
}

// writes the current level number into the HUD
function updateLevelDisplay(levelIndex) {
    document.getElementById("levelDisplay").textContent = "Level: " + (levelIndex + 1);
}

// fills in and reveals the end-of-game message screen (win or lose)
function showMessageScreen(title, message) {
    document.getElementById("messageTitle").textContent = title;
    document.getElementById("messageText").textContent = message;
    document.getElementById("messageScreen").classList.remove("hidden");
}

// hides the end-of-game message screen again, used on restart
function hideMessageScreen() {
    document.getElementById("messageScreen").classList.add("hidden");
}

export { updateHUD, updateLevelDisplay, showMessageScreen, hideMessageScreen };