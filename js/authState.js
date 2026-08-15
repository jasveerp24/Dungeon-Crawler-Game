// shared helpers for reading who is currently logged in, so any page
// can check login state without knowing anything about the login forms

const currentUserStorageKey = "dungeonCrawlerCurrentUser";

// returns the username of whoever is logged in, or null if nobody is
function getCurrentUsername() {
    return localStorage.getItem(currentUserStorageKey);
}

// true if someone is currently logged in, false otherwise
function isLoggedIn() {
    return getCurrentUsername() !== null;
}

// marks a user as logged in, called after a successful login or registration
function setCurrentUsername(username) {
    localStorage.setItem(currentUserStorageKey, username);
}

// clears the current user, used by the logout button
function logOut() {
    localStorage.removeItem(currentUserStorageKey);
}

export { getCurrentUsername, isLoggedIn, setCurrentUsername, logOut };