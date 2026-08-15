// gameState.js
// Owns the single shared game-state object (dungeon, player, monsters,
// pickups, score, timers) and everything to do with building a level.

import { levelConfig } from "./levelConfig.js";
import { generateDungeon, getRoomCenter } from "./dungeonGenerator.js";
import { Player } from "./player.js";
import { Monster } from "./monster.js";
import { isCollidingWithWall } from "./collision.js";
import { updateLevelDisplay, hideMessageScreen } from "./hud.js";

// 26x18 grid paired with the 30px TILE_SIZE in render.js, matching the
// 780x540 canvas exactly, must stay in sync if either value changes
const GRID_WIDTH = 26;
const GRID_HEIGHT = 18;
const MIN_PICKUP_DISTANCE = 1.5; // tiles - strict enough that pickups never visually touch

// the single shared state object, every module reads/writes this same reference
const gameState = {
    currentLevelIndex: 0,
    grid: [],
    rooms: [],
    player: new Player(1, 1),
    monsters: [],
    keys: [],
    hidingSpots: [],
    extraLives: [],
    exit: { x: 0, y: 0 },
    keysNeeded: 1,
    score: 0,
    multiplier: 1,
    wasSpottedThisLevel: false,
    gameOver: false,
    levelWon: false,
    levelStartTime: 0,
    playerInvincibleUntil: 0,
    boosterPickup: null,
    boosterType: null,
    boosterActiveUntil: 0,
    hideStartTime: null,
    bushOverstayCount: 0
};

// checks a candidate position against every pickup already placed this level
function isFarEnoughFromOccupied(x, y, occupiedPositions) {
    let i = 0;
    while (i < occupiedPositions.length) {
        const dx = x - occupiedPositions[i].x;
        const dy = y - occupiedPositions[i].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < MIN_PICKUP_DISTANCE) {
            return false;
        }
        i = i + 1;
    }
    return true;
}

// tries the room's centre first, then a ring of offsets, returns the
// first candidate that's walkable and far enough from other pickups
function findFreePosition(room, grid, occupiedPositions) {
    const baseCenter = toTileCenter(getRoomCenter(room));

    const offsets = [
        { x: 0, y: 0 },
        { x: -1.5, y: 0 }, { x: 1.5, y: 0 },
        { x: 0, y: -1.5 }, { x: 0, y: 1.5 },
        { x: -1.5, y: -1.5 }, { x: 1.5, y: -1.5 },
        { x: -1.5, y: 1.5 }, { x: 1.5, y: 1.5 }
    ];

    let i = 0;
    while (i < offsets.length) {
        const candidateX = baseCenter.x + offsets[i].x;
        const candidateY = baseCenter.y + offsets[i].y;

        const onWall = isCollidingWithWall(candidateX, candidateY, grid, 0.3);
        const farEnough = isFarEnoughFromOccupied(candidateX, candidateY, occupiedPositions);

        if (!onWall && farEnough) {
            return { x: candidateX, y: candidateY };
        }
        i = i + 1;
    }

    // nothing cleared both checks, fall back to centre rather than crashing
    return baseCenter;
}

// finds the next unused room index, wrapping around, skipping spawn and exit rooms
function pickAvailableRoomIndex(rooms, usedRoomIndices, startOffset) {
    const lastRoomIndex = rooms.length - 1;
    const roomCount = rooms.length;

    let attempt = 0;
    while (attempt < roomCount) {
        const candidate = (startOffset + attempt) % roomCount;

        if (candidate !== 0 && candidate !== lastRoomIndex) {
            if (!usedRoomIndices.includes(candidate)) {
                return candidate;
            }
        }
        attempt = attempt + 1;
    }

    // fallback if every room is somehow taken, reuse a room rather than crashing
    if (roomCount > 2) {
        return 1;
    }
    return 0;
}

// converts a plain tile index into the centre of that tile, since
// collision and rendering both expect positions already centred
function toTileCenter(point) {
    return { x: point.x + 0.5, y: point.y + 0.5 };
}

// builds a back-and-forth patrol route across a room, inset scales with
// room width so it doesn't collapse to zero distance in small rooms
function buildPatrolRoute(room) {
    const y = room.y + Math.floor(room.height / 2) + 0.5;
    const inset = Math.min(1.5, room.width / 4);
    const pointA = { x: room.x + inset, y: y };
    const pointB = { x: room.x + room.width - inset, y: y };
    return [pointA, pointB];
}

// generates a fresh dungeon and populates gameState with monsters, keys,
// and every other pickup for the given level
function loadLevel(levelIndex) {
    const config = levelConfig[levelIndex];
    const dungeon = generateDungeon(config.roomCount, GRID_WIDTH, GRID_HEIGHT);

    gameState.grid = dungeon.grid;
    gameState.rooms = dungeon.rooms;
    gameState.wasSpottedThisLevel = false;
    gameState.hideStartTime = null;
    gameState.bushOverstayCount = 0;
    gameState.keysNeeded = config.keysNeeded;
    gameState.levelStartTime = Date.now();

    const spawnCenter = toTileCenter(getRoomCenter(gameState.rooms[0]));
    gameState.player.x = spawnCenter.x;
    gameState.player.y = spawnCenter.y;
    gameState.player.keysCollected = 0;

    // tracks every room already handed out this level, so pickups never share a room
    const usedRoomIndices = [];

    // tracks every pickup's actual position, catches two pickups landing close
    // together even within the same room
    const occupiedPositions = [];

    gameState.monsters = [];
    let m = 0;
    while (m < config.monsterCount) {
        const roomIndex = (m % (gameState.rooms.length - 1)) + 1; // skip spawn room
        const room = gameState.rooms[roomIndex];
        const center = toTileCenter(getRoomCenter(room));
        const patrolRoute = buildPatrolRoute(room);
        gameState.monsters.push(new Monster(center.x, center.y, patrolRoute, config.monsterSpeed, config.visionRange));
        m = m + 1;
    }

    gameState.keys = [];
    let k = 0;
    while (k < config.keysNeeded) {
        const roomIndex = pickAvailableRoomIndex(gameState.rooms, usedRoomIndices, k + 1);
        usedRoomIndices.push(roomIndex);
        const room = gameState.rooms[roomIndex];
        const position = findFreePosition(room, gameState.grid, occupiedPositions);
        occupiedPositions.push(position);
        gameState.keys.push({ x: position.x, y: position.y, collected: false });
        k = k + 1;
    }

    // extra life pickups only on level 3 and 4 (index 2 and 3), one per level
    gameState.extraLives = [];
    if (levelIndex === 2 || levelIndex === 3) {
        const lifeRoomIndex = pickAvailableRoomIndex(gameState.rooms, usedRoomIndices, usedRoomIndices.length + 1);
        usedRoomIndices.push(lifeRoomIndex);
        const lifeRoom = gameState.rooms[lifeRoomIndex];
        const lifePosition = findFreePosition(lifeRoom, gameState.grid, occupiedPositions);
        occupiedPositions.push(lifePosition);
        gameState.extraLives.push({ x: lifePosition.x, y: lifePosition.y, collected: false });
    }

    // hiding spots only on level 4 and 5 (index 3 and 4), two per level
    gameState.hidingSpots = [];
    if (levelIndex === 3 || levelIndex === 4) {
        const spotRoomIndexA = pickAvailableRoomIndex(gameState.rooms, usedRoomIndices, usedRoomIndices.length + 1);
        usedRoomIndices.push(spotRoomIndexA);
        const roomA = gameState.rooms[spotRoomIndexA];
        const positionA = findFreePosition(roomA, gameState.grid, occupiedPositions);
        occupiedPositions.push(positionA);
        gameState.hidingSpots.push({ x: positionA.x, y: positionA.y });

        const spotRoomIndexB = pickAvailableRoomIndex(gameState.rooms, usedRoomIndices, usedRoomIndices.length + 1);
        usedRoomIndices.push(spotRoomIndexB);
        const roomB = gameState.rooms[spotRoomIndexB];
        const positionB = findFreePosition(roomB, gameState.grid, occupiedPositions);
        occupiedPositions.push(positionB);
        gameState.hidingSpots.push({ x: positionB.x, y: positionB.y });
    }

    // boosters only on level 4 (speed, index 3) and level 5 (invisibility, index 4)
    gameState.boosterPickup = null;
    gameState.boosterType = null;
    gameState.boosterActiveUntil = 0;

    if (levelIndex === 3) {
        gameState.boosterType = "speed";
    } else if (levelIndex === 4) {
        gameState.boosterType = "invisibility";
    }

    if (gameState.boosterType !== null) {
        const boosterRoomIndex = pickAvailableRoomIndex(gameState.rooms, usedRoomIndices, usedRoomIndices.length + 1);
        usedRoomIndices.push(boosterRoomIndex);
        const boosterRoom = gameState.rooms[boosterRoomIndex];
        const boosterPosition = findFreePosition(boosterRoom, gameState.grid, occupiedPositions);
        occupiedPositions.push(boosterPosition);
        gameState.boosterPickup = { x: boosterPosition.x, y: boosterPosition.y, collected: false };
    }

    const exitRoom = gameState.rooms[gameState.rooms.length - 1];
    gameState.exit = toTileCenter(getRoomCenter(exitRoom));

    updateLevelDisplay(levelIndex);
}

// moves the player back to spawn and resets every monster to its patrol start
function respawnPlayer() {
    const spawnCenter = toTileCenter(getRoomCenter(gameState.rooms[0]));
    gameState.player.x = spawnCenter.x;
    gameState.player.y = spawnCenter.y;

    let i = 0;
    while (i < gameState.monsters.length) {
        gameState.monsters[i].x = gameState.monsters[i].startX;
        gameState.monsters[i].y = gameState.monsters[i].startY;
        gameState.monsters[i].patrolIndex = 0;
        gameState.monsters[i].state = "patrol";
        gameState.monsters[i].lastKnownPosition = null;
        gameState.monsters[i].searchTimer = 0;
        i = i + 1;
    }
}

// resets every run-level stat back to the start and loads level 1 again
function restartGame() {
    gameState.currentLevelIndex = 0;
    gameState.score = 0;
    gameState.multiplier = 1;
    gameState.gameOver = false;
    gameState.levelWon = false;
    gameState.player.lives = 3;
    gameState.playerInvincibleUntil = 0;
    hideMessageScreen();
    loadLevel(0);
}

export { gameState, loadLevel, restartGame, respawnPlayer };