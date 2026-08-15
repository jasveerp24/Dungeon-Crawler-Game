// scoring.js
// Score maths plus leaderboard persistence in one place.

const BASE_EXIT_POINTS = 100;
const KEY_POINTS = 25;
const STEALTH_BONUS = 50;
const TIME_BONUS_PER_SECOND = 2;
const LIFE_BONUS_POINTS = 30;
const BUSH_OVERSTAY_PENALTY = 15;
const STORAGE_KEY = "dungeonCrawlerLeaderboard";

// combines exit points, key points, stealth/time/life bonuses, the streak
// multiplier and the bush penalty into one level's final score
function calculateLevelScore(keysCollected, wasSpotted, secondsTaken, livesRemaining, bushOverstayCount, multiplier) {
    let score = BASE_EXIT_POINTS;
    score = score + (keysCollected * KEY_POINTS);

    if (!wasSpotted) {
        score = score + STEALTH_BONUS;
    }

    const timeBonus = Math.max(0, 60 - secondsTaken) * TIME_BONUS_PER_SECOND;
    score = score + timeBonus;

    score = score + (livesRemaining * LIFE_BONUS_POINTS);

    score = score * multiplier;

    const bushPenalty = bushOverstayCount * BUSH_OVERSTAY_PENALTY;
    score = score - bushPenalty;

    score = Math.max(0, score);

    return Math.round(score);
}

// resets the streak multiplier to 1 if caught, otherwise grows it up to a cap of 4
function updateMultiplier(currentMultiplier, wasCaughtThisLevel) {
    if (wasCaughtThisLevel) {
        return 1;
    } else {
        return Math.min(currentMultiplier + 0.5, 4);
    }
}

// finds the index of an existing leaderboard entry for the given username, or -1
function findEntryIndexByUsername(leaderboard, username) {
    let index = 0;
    while (index < leaderboard.length) {
        if (leaderboard[index].username === username) {
            return index;
        }
        index = index + 1;
    }
    return -1;
}

// a new score only overwrites the stored one if it's strictly higher, or ties
// on score and reached the exit in fewer levels
function isNewScoreBetter(newScore, newLevelReached, existingEntry) {
    if (newScore > existingEntry.score) {
        return true;
    }
    if (newScore === existingEntry.score && newLevelReached < existingEntry.levelReached) {
        return true;
    }
    return false;
}

// saves a run's result, each username appears at most once, replacing their
// entry only if the new run is better rather than adding a duplicate row
function saveScore(username, score, levelReached) {
    const leaderboard = getLeaderboard();
    const existingIndex = findEntryIndexByUsername(leaderboard, username);

    if (existingIndex === -1) {
        leaderboard.push({ username: username, score: score, levelReached: levelReached });
    } else {
        const existingEntry = leaderboard[existingIndex];
        if (isNewScoreBetter(score, levelReached, existingEntry)) {
            leaderboard[existingIndex] = { username: username, score: score, levelReached: levelReached };
        }
    }

    leaderboard.sort(function compareEntries(entryA, entryB) {
        if (entryB.score !== entryA.score) {
            return entryB.score - entryA.score;
        }
        return entryA.levelReached - entryB.levelReached;
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(leaderboard));
}

// reads the full leaderboard from storage, not just the top 10, so a
// player's rank can still be found even if they sit outside the visible table
function getLeaderboard() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
        return [];
    }
    return JSON.parse(stored);
}

export { calculateLevelScore, updateMultiplier, saveScore, getLeaderboard };