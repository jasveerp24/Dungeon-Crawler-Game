// applies whichever brightness value is currently saved in session storage
// to the whole page, so it stays consistent while navigating and resets
// once the tab closes

const brightnessStorageKey = "dungeonCrawlerBrightness";

// reads the saved brightness, falls back to 100 (normal) if nothing is saved
export function getStoredBrightness() {
    const rawBrightness = sessionStorage.getItem(brightnessStorageKey);
    let brightness = 100;
    if (rawBrightness !== null) {
        brightness = Number(rawBrightness);
    }
    return brightness;
}

// applies a brightness value to the whole page via a filter on the body
export function applyBrightness(brightnessValue) {
    document.body.style.filter = "brightness(" + brightnessValue + "%)";
}

// runs the moment this module is imported, so every page shows the
// saved brightness on load without any extra setup code
applyBrightness(getStoredBrightness());