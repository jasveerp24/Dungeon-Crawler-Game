// populates the rankings table and the current user's position card on
// rankings.html, reading leaderboard data saved by scoring.js

// the leaderboard is an array shaped like { username, score, levelReached },
// already deduplicated and sorted by scoring.js before saving, so this
// file's job is reading it and deciding how much to display

import { getCurrentUsername } from "./authState.js";

const leaderboardStorageKey = "dungeonCrawlerLeaderboard";
const MAX_VISIBLE_ENTRIES = 10;

const rankingsBody = document.getElementById("rankingsBody");
const currentUserCard = document.getElementById("currentUserCard");
const currentUserRankText = document.getElementById("currentUserRank");
const currentUserNameText = document.getElementById("currentUserName");
const currentUserScoreText = document.getElementById("currentUserScore");
const currentUserLevelText = document.getElementById("currentUserLevel");

// reads the leaderboard array from local storage, empty array if none saved
function getLeaderboard() {
    const rawLeaderboard = localStorage.getItem(leaderboardStorageKey);
    let leaderboard = [];
    if (rawLeaderboard !== null) {
        leaderboard = JSON.parse(rawLeaderboard);
    }
    return leaderboard;
}

// sorts highest score first, ties broken by fewer levels to reach the
// exit, matching the same rule scoring.js applies before saving
function sortLeaderboard(leaderboard) {
    leaderboard.sort(function compareEntries(entryA, entryB) {
        if (entryB.score !== entryA.score) {
            return entryB.score - entryA.score;
        }
        return entryA.levelReached - entryB.levelReached;
    });
    return leaderboard;
}

// builds the rank cell, a coloured badge for the top three, plain text after that
function createRankCell(position) {
    const cell = document.createElement("td");

    if (position === 1) {
        const badge = document.createElement("span");
        badge.className = "rankBadge rankGold";
        badge.textContent = "1";
        cell.appendChild(badge);
    } else if (position === 2) {
        const badge = document.createElement("span");
        badge.className = "rankBadge rankSilver";
        badge.textContent = "2";
        cell.appendChild(badge);
    } else if (position === 3) {
        const badge = document.createElement("span");
        badge.className = "rankBadge rankBronze";
        badge.textContent = "3";
        cell.appendChild(badge);
    } else {
        cell.textContent = position;
    }

    return cell;
}

// builds one row of the rankings table for a single leaderboard entry
function createRankingsRow(entry, position) {
    const row = document.createElement("tr");

    row.appendChild(createRankCell(position));

    const nameCell = document.createElement("td");
    nameCell.textContent = entry.username;
    row.appendChild(nameCell);

    const scoreCell = document.createElement("td");
    scoreCell.textContent = entry.score;
    row.appendChild(scoreCell);

    const levelCell = document.createElement("td");
    levelCell.textContent = entry.levelReached;
    row.appendChild(levelCell);

    return row;
}

// fills the table with the top MAX_VISIBLE_ENTRIES rows only, using
// slice() so the full array stays untouched for the current user card below
function renderRankingsTable(leaderboard) {
    rankingsBody.innerHTML = "";

    if (leaderboard.length === 0) {
        const emptyRow = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 4;
        emptyCell.textContent = "No players yet. Play the game to appear on the leaderboard!";
        emptyRow.appendChild(emptyCell);
        rankingsBody.appendChild(emptyRow);
        return;
    }

    const visibleEntries = leaderboard.slice(0, MAX_VISIBLE_ENTRIES);

    let index = 0;
    while (index < visibleEntries.length) {
        const row = createRankingsRow(visibleEntries[index], index + 1);
        rankingsBody.appendChild(row);
        index = index + 1;
    }
}

// shows the logged in player's own position even if off the visible table,
// searches the full sorted leaderboard so it still finds a lower rank
function renderCurrentUserCard(leaderboard) {
    const currentUsername = getCurrentUsername();

    if (currentUsername === null) {
        currentUserCard.classList.add("hidden");
        return;
    }

    let index = 0;
    let foundPosition = -1;
    let foundEntry = null;
    while (index < leaderboard.length) {
        if (leaderboard[index].username === currentUsername) {
            foundPosition = index + 1;
            foundEntry = leaderboard[index];
        }
        index = index + 1;
    }

    if (foundEntry === null) {
        currentUserCard.classList.add("hidden");
        return;
    }

    currentUserRankText.textContent = foundPosition;
    currentUserNameText.textContent = foundEntry.username;
    currentUserScoreText.textContent = foundEntry.score;
    currentUserLevelText.textContent = foundEntry.levelReached;
    currentUserCard.classList.remove("hidden");
}

const leaderboard = sortLeaderboard(getLeaderboard());
renderRankingsTable(leaderboard);
renderCurrentUserCard(leaderboard);