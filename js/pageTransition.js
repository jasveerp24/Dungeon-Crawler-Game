// pageTransition.js
// Provides the white-screen transition used for level changes and page transition

const HOLD_DURATION_MS = 800;

const overlay = document.createElement("div");
overlay.classList.add("pageTransitionOverlay");
document.body.appendChild(overlay);

// every fresh page load starts fully white and fades away
// setTimeout lets the browser paint the white overlay first
overlay.classList.add("pageTransitionActive");
setTimeout(function revealPage() {
    overlay.classList.remove("pageTransitionActive");
}, 50);

// used in play.html between dungeon levels, fades to white, holds,
// runs the callback while fully white (where the next level is built),
// then fades back
function runLevelTransition(onMidpoint) {
    overlay.classList.add("pageTransitionActive");
    setTimeout(function handleMidpoint() {
        onMidpoint();
        overlay.classList.remove("pageTransitionActive");
    }, HOLD_DURATION_MS);
}

// used when navigating to a different page, fades to white then changes
// page, no fade-out needed since the arriving page fades itself in
function transitionToPage(url) {
    overlay.classList.add("pageTransitionActive");
    setTimeout(function navigate() {
        window.location.href = url;
    }, HOLD_DURATION_MS);
}

// intercepts nav link clicks so every page gets the transition
// automatically, without an onclick attribute added to every link by hand
function interceptNavLinks() {
    const links = document.querySelectorAll("a.navLink, a.navBrand");
    let i = 0;
    while (i < links.length) {
        links[i].addEventListener("click", function handleNavClick(event) {
            event.preventDefault();
            transitionToPage(event.currentTarget.href);
        });
        i = i + 1;
    }
}
interceptNavLinks();

export { runLevelTransition, transitionToPage };