// audio.js
// Central sound-effect and ambience player, every gameplay module calls
// playSound(name) here rather than creating its own Audio objects.

const VOLUME_STORAGE_KEY = "dungeonCrawlerVolume";

// preloaded base clips, playSound clones these rather than playing them directly
const soundLibrary = {
    bushEntry: new Audio("../sounds/sfx/bushEntry.mp3"),
    doorOpen: new Audio("../sounds/sfx/doorOpen.mp3"),
    getKey: new Audio("../sounds/sfx/getKey.mp3"),
    hitSound: new Audio("../sounds/sfx/hitSound.mp3"),
    monsterAlert: new Audio("../sounds/sfx/monsterAlert.mp3"),
    gameOver: new Audio("../sounds/sfx/gameOver.mp3"),
    victoryCheer: new Audio("../sounds/sfx/victoryCheer.mp3"),
    pickupChime: new Audio("../sounds/sfx/pickupChime.mp3")
};

// ambience track, currently pointed at a placeholder src until a real file is picked
const ambienceTrack = new Audio("../sounds/ambience/dungeonAmbience.mp3");
ambienceTrack.loop = true;

// reads the saved volume slider (0-10) and converts it to the 0-1 range Audio expects
function getCurrentVolume() {
    const rawVolume = sessionStorage.getItem(VOLUME_STORAGE_KEY);
    let volume = 7;
    if (rawVolume !== null) {
        volume = Number(rawVolume);
    }
    return volume / 10;
}

// plays a one-shot sound by name, cloning the base Audio so overlapping
// occurrences (two monsters detecting at once) don't cut each other off
function playSound(name) {
    const baseSound = soundLibrary[name];

    if (baseSound === undefined) {
        return;
    }

    const instance = baseSound.cloneNode();
    instance.volume = getCurrentVolume();
    instance.play();
}

// starts the looping ambience track, safe to call even with the placeholder src
function startAmbience() {
    ambienceTrack.volume = getCurrentVolume();
    ambienceTrack.play().catch(function ignorePlaybackError() {
        // no ambience file yet, or autoplay was blocked, nothing to do here
    });
}

// stops and rewinds the ambience track, used when leaving the game page
function stopAmbience() {
    ambienceTrack.pause();
    ambienceTrack.currentTime = 0;
}

export { playSound, startAmbience, stopAmbience };