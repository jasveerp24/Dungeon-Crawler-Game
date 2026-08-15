// handles the homepage's welcome message, the Play button transition,
// and the logout confirmation flow

import { logOut, getCurrentUsername } from "./authState.js";
import { transitionToPage } from "./pageTransition.js";

const welcomeMessage = document.getElementById("welcomeMessage");
const playButton = document.getElementById("playButton");
const logoutConfirmOverlay = document.getElementById("logoutConfirmOverlay");
const logoutConfirmYes = document.getElementById("logoutConfirmYes");
const logoutConfirmCancel = document.getElementById("logoutConfirmCancel");

// fills in the logged in player's name, if someone is logged in
function showWelcomeMessage() {
    const username = getCurrentUsername();
    if (username !== null) {
        welcomeMessage.textContent = "Hello, " + username + "!";
    }
}

// stops the default link navigation and uses the white transition instead
function handlePlayClick(event) {
    event.preventDefault();
    transitionToPage("play.html");
}

// shows the logout confirmation modal
function confirmLogout() {
    logoutConfirmOverlay.classList.remove("hidden");
}

// hides the logout confirmation modal without logging out
function cancelLogout() {
    logoutConfirmOverlay.classList.add("hidden");
}

// clears the logged in user and sends them back to the login page
function handleLogoutConfirmed() {
    logOut();
    transitionToPage("../index.html");
}

playButton.addEventListener("click", handlePlayClick);
logoutConfirmYes.addEventListener("click", handleLogoutConfirmed);
logoutConfirmCancel.addEventListener("click", cancelLogout);

showWelcomeMessage();

// confirmLogout is called from an onclick attribute in home.html, so it
// needs attaching to window rather than just declared in the module
window.confirmLogout = confirmLogout;