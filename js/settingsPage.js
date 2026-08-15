// loads and saves the player's volume and brightness settings for
// settings.html, using session storage so choices reset each tab

import { applyBrightness, getStoredBrightness } from "./applyBrightness.js";

const volumeStorageKey = "dungeonCrawlerVolume";
const brightnessStorageKey = "dungeonCrawlerBrightness";

const volumeSlider = document.getElementById("volumeSlider");
const brightnessSlider = document.getElementById("brightnessSlider");

// reads the saved volume, falls back to 7 if nothing is saved this session
function getStoredVolume() {
    const rawVolume = sessionStorage.getItem(volumeStorageKey);
    let volume = 7;
    if (rawVolume !== null) {
        volume = Number(rawVolume);
    }
    return volume;
}

// sets both sliders to match whatever is currently saved, the brightness
// filter itself is already applied by applyBrightness.js on page load
function loadSettings() {
    const volume = getStoredVolume();
    const brightness = getStoredBrightness();

    volumeSlider.value = volume;
    brightnessSlider.value = brightness;
}

// saves the current volume slider value to session storage
function saveVolume() {
    sessionStorage.setItem(volumeStorageKey, volumeSlider.value);
}

// saves the brightness value and applies it immediately, not just on reload
function saveBrightness() {
    const brightness = brightnessSlider.value;
    sessionStorage.setItem(brightnessStorageKey, brightness);
    applyBrightness(brightness);
}

loadSettings();

// "input" fires continuously while dragging, so settings update live
volumeSlider.addEventListener("input", saveVolume);
brightnessSlider.addEventListener("input", saveBrightness);