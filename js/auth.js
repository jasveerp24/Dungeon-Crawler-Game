// handles the login/register tabs and live field validation for index.html.
// this module does not touch the main game modules


import { setCurrentUsername, isLoggedIn } from "./authState.js";
import { transitionToPage } from "./pageTransition.js";

const usersStorageKey = "dungeonCrawlerUsers";

// used by both the live email check and the submit validation
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginTabButton = document.getElementById("loginTabButton");
const registerTabButton = document.getElementById("registerTabButton");
const loginPanel = document.getElementById("loginPanel");
const registerPanel = document.getElementById("registerPanel");

const loginUsernameInput = document.getElementById("loginUsername");
const loginPasswordInput = document.getElementById("loginPassword");
const loginErrorText = document.getElementById("loginError");

const registerUsernameInput = document.getElementById("registerUsername");
const registerEmailInput = document.getElementById("registerEmail");
const registerAgeInput = document.getElementById("registerAge");
const registerPasswordInput = document.getElementById("registerPassword");
const registerErrorText = document.getElementById("registerError");

// switches between the login and register panels
function showAuthTab(tabName) {
    if (tabName === "login") {
        loginPanel.classList.remove("hidden");
        registerPanel.classList.add("hidden");
        loginTabButton.classList.add("activeTab");
        registerTabButton.classList.remove("activeTab");
    } else {
        registerPanel.classList.remove("hidden");
        loginPanel.classList.add("hidden");
        registerTabButton.classList.add("activeTab");
        loginTabButton.classList.remove("activeTab");
    }
}

// shows, updates, or clears the status message under a form
function setFieldMessage(element, message, type) {
    if (message === "") {
        element.textContent = "";
        element.classList.add("hidden");
        element.classList.remove("success");
        return;
    }

    element.textContent = message;
    element.classList.remove("hidden");

    if (type === "success") {
        element.classList.add("success");
    } else {
        element.classList.remove("success");
    }
}

// reads the full list of registered users from local storage
function getStoredUsers() {
    const rawUsers = localStorage.getItem(usersStorageKey);
    let users = [];
    if (rawUsers !== null) {
        users = JSON.parse(rawUsers);
    }
    return users;
}

// writes the full list of registered users back to local storage
function saveStoredUsers(users) {
    localStorage.setItem(usersStorageKey, JSON.stringify(users));
}

// looks through stored users for a username match, case insensitive
function findUserByUsername(users, username) {
    let index = 0;
    let foundUser = null;
    while (index < users.length) {
        if (users[index].username.toLowerCase() === username.toLowerCase()) {
            foundUser = users[index];
        }
        index = index + 1;
    }
    return foundUser;
}

// looks through stored users for an email match, case insensitive
function findUserByEmail(users, email) {
    let index = 0;
    let foundUser = null;
    while (index < users.length) {
        if (users[index].email.toLowerCase() === email.toLowerCase()) {
            foundUser = users[index];
        }
        index = index + 1;
    }
    return foundUser;
}

// scans a password and reports which character types it contains
function analysePassword(password) {
    let hasUpper = false;
    let hasLower = false;
    let hasNumber = false;
    let hasSpecial = false;

    let index = 0;
    while (index < password.length) {
        const character = password[index];

        if (character >= "A" && character <= "Z") {
            hasUpper = true;
        } else if (character >= "a" && character <= "z") {
            hasLower = true;
        } else if (character >= "0" && character <= "9") {
            hasNumber = true;
        } else {
            hasSpecial = true;
        }

        index = index + 1;
    }

    return {
        hasUpper: hasUpper,
        hasLower: hasLower,
        hasNumber: hasNumber,
        hasSpecial: hasSpecial
    };
}

// builds a list of what's still missing from a password's requirements
function getMissingPasswordRequirements(password, analysis) {
    const missing = [];

    if (password.length < 8) {
        missing.push("at least 8 characters");
    }
    if (!analysis.hasUpper) {
        missing.push("an uppercase letter");
    }
    if (!analysis.hasLower) {
        missing.push("a lowercase letter");
    }
    if (!analysis.hasNumber) {
        missing.push("a number");
    }
    if (!analysis.hasSpecial) {
        missing.push("a special character");
    }

    return missing;
}

// live check, email format, runs on every keystroke
registerEmailInput.addEventListener("input", function checkEmailLive() {
    const email = registerEmailInput.value.trim();

    if (email === "") {
        setFieldMessage(registerErrorText, "", "");
    } else if (!emailPattern.test(email)) {
        setFieldMessage(registerErrorText, "Email format should be example@domain.com", "error");
    } else {
        setFieldMessage(registerErrorText, "", "");
    }
});

// live check, username length, runs on every keystroke
registerUsernameInput.addEventListener("input", function checkUsernameLive() {
    const username = registerUsernameInput.value.trim();

    if (username.length > 0 && username.length < 5) {
        setFieldMessage(registerErrorText, "Username must be at least 5 characters", "error");
    } else {
        setFieldMessage(registerErrorText, "", "");
    }
});

// live check, age range, runs on every keystroke
registerAgeInput.addEventListener("input", function checkAgeLive() {
    const rawAge = registerAgeInput.value;
    const age = parseInt(rawAge);

    if (rawAge !== "" && (age < 13 || age > 100)) {
        setFieldMessage(registerErrorText, "Please enter a valid age between 13 and 100", "error");
    } else {
        setFieldMessage(registerErrorText, "", "");
    }
});

// live check, password strength, runs on every keystroke
registerPasswordInput.addEventListener("input", function checkPasswordLive() {
    const password = registerPasswordInput.value;

    if (password.length === 0) {
        setFieldMessage(registerErrorText, "", "");
        return;
    }

    const analysis = analysePassword(password);
    const missing = getMissingPasswordRequirements(password, analysis);

    if (missing.length > 0) {
        setFieldMessage(registerErrorText, "Missing: " + missing.join(", "), "error");
    } else {
        setFieldMessage(registerErrorText, "Strong password", "success");
    }
});

// marks a user as logged in and sends them to the homepage
function logInAs(username) {
    setCurrentUsername(username);
    transitionToPage("html/home.html");
}

// handles the login form being submitted
function handleLoginSubmit(event) {
    event.preventDefault();
    setFieldMessage(loginErrorText, "", "");

    const username = loginUsernameInput.value.trim();
    const password = loginPasswordInput.value;

    if (username === "" || password === "") {
        setFieldMessage(loginErrorText, "Please enter both a username and a password.", "error");
        return;
    }

    const users = getStoredUsers();
    const matchingUser = findUserByUsername(users, username);

    if (matchingUser === null) {
        setFieldMessage(loginErrorText, "No account found with that username.", "error");
        return;
    }

    if (matchingUser.password !== password) {
        setFieldMessage(loginErrorText, "Incorrect password.", "error");
        return;
    }

    logInAs(matchingUser.username);
}

// handles the register form being submitted, re-runs every check the
// live listeners cover since a pasted value skips input events
function handleRegisterSubmit(event) {
    event.preventDefault();
    setFieldMessage(registerErrorText, "", "");

    const username = registerUsernameInput.value.trim();
    const email = registerEmailInput.value.trim();
    const age = registerAgeInput.value.trim();
    const password = registerPasswordInput.value;

    if (username === "" || email === "" || age === "" || password === "") {
        setFieldMessage(registerErrorText, "Please fill in every field.", "error");
        return;
    }

    if (username.length < 5) {
        setFieldMessage(registerErrorText, "Username must be at least 5 characters.", "error");
        return;
    }

    if (!emailPattern.test(email)) {
        setFieldMessage(registerErrorText, "Please enter a valid email address.", "error");
        return;
    }

    const ageNumber = parseInt(age);
    if (ageNumber < 13 || ageNumber > 100) {
        setFieldMessage(registerErrorText, "Please enter a valid age between 13 and 100.", "error");
        return;
    }

    const analysis = analysePassword(password);
    const missing = getMissingPasswordRequirements(password, analysis);

    if (missing.length > 0) {
        setFieldMessage(registerErrorText, "Password needs: " + missing.join(", ") + ".", "error");
        return;
    }

    const users = getStoredUsers();

    if (findUserByUsername(users, username) !== null) {
        setFieldMessage(registerErrorText, "That username is already taken.", "error");
        return;
    }

    if (findUserByEmail(users, email) !== null) {
        setFieldMessage(registerErrorText, "That email is already registered.", "error");
        return;
    }

    const newUser = {
        username: username,
        email: email,
        age: ageNumber,
        password: password
    };

    users.push(newUser);
    saveStoredUsers(users);

    showAuthTab("login");
    loginUsernameInput.value = newUser.username;
    setFieldMessage(loginErrorText, "Account created. Please log in.", "success");
}

loginPanel.addEventListener("submit", handleLoginSubmit);
registerPanel.addEventListener("submit", handleRegisterSubmit);

// already logged in players landing back on the login page go straight home
if (isLoggedIn()) {
    transitionToPage("html/home.html");
}

// showAuthTab is called from onclick attributes in index.html, so it
// needs attaching to window rather than just declared in the module
window.showAuthTab = showAuthTab;