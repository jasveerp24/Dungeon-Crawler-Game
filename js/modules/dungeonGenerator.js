// dungeonGenerator.js
// Builds a 2D grid of "floor"/"wall" tiles: rooms placed randomly, then
// connected in sequence with corridors, based on roomCount.

// builds an all-wall grid, carves rooms into it, then connects them
function generateDungeon(roomCount, gridWidth, gridHeight) {
    const grid = [];
    let row = 0;
    while (row < gridHeight) {
        const rowTiles = [];
        let col = 0;
        while (col < gridWidth) {
            rowTiles.push("wall");
            col = col + 1;
        }
        grid.push(rowTiles);
        row = row + 1;
    }

    const rooms = [];
    let attempts = 0;
    // 600x rather than 30x: raising this alone barely helps once the grid is
    // crowded, room size below matters more, but a higher cap still adds a bit
    const maxAttempts = roomCount * 600;

    // keeps trying random placements until enough rooms are placed or attempts run out
    while (rooms.length < roomCount && attempts < maxAttempts) {
        attempts = attempts + 1;

        // weighted small/medium/large mix so the dungeon doesn't look uniform
        const width = randomRoomSize();
        const height = randomRoomSize();
        const x = randomInt(1, gridWidth - width - 2);
        const y = randomInt(1, gridHeight - height - 2);

        const newRoom = { x: x, y: y, width: width, height: height };

        if (!overlapsAnyRoom(newRoom, rooms)) {
            carveRoom(grid, newRoom);
            rooms.push(newRoom);
        }
    }

    // connects each room to its nearest already-placed room, so corridor
    // length varies naturally instead of every corridor being similar
    let i = 1;
    while (i < rooms.length) {
        const nearestRoom = findNearestRoom(rooms[i], rooms, i);
        connectRooms(grid, rooms[i], nearestRoom);
        i = i + 1;
    }

    return { grid: grid, rooms: rooms };
}

// rolls a room width or height, 50% small / 30% medium / 20% large
function randomRoomSize() {
    const roll = Math.random();
    if (roll < 0.5) {
        return randomInt(3, 4);
    } else if (roll < 0.8) {
        return randomInt(4, 5);
    } else {
        return randomInt(5, 7);
    }
}

// finds whichever room among rooms[0..upToIndex) has its centre closest to targetRoom's
function findNearestRoom(targetRoom, rooms, upToIndex) {
    const targetCenter = getRoomCenter(targetRoom);

    let nearestRoom = rooms[0];
    let nearestDistance = Infinity;

    let i = 0;
    while (i < upToIndex) {
        const candidateCenter = getRoomCenter(rooms[i]);
        const dx = targetCenter.x - candidateCenter.x;
        const dy = targetCenter.y - candidateCenter.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestRoom = rooms[i];
        }
        i = i + 1;
    }

    return nearestRoom;
}

// returns a random whole number between min and max, inclusive
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// checks newRoom against every existing room to see if it would overlap
function overlapsAnyRoom(newRoom, rooms) {
    const padding = 1;
    let i = 0;
    while (i < rooms.length) {
        const room = rooms[i];
        const overlapsX = newRoom.x + newRoom.width + padding > room.x && room.x + room.width + padding > newRoom.x;
        const overlapsY = newRoom.y + newRoom.height + padding > room.y && room.y + room.height + padding > newRoom.y;

        if (overlapsX && overlapsY) {
            return true;
        }
        i = i + 1;
    }
    return false;
}

// makes every tile inside the room walkable (floor)
function carveRoom(grid, room) {
    let y = room.y;
    while (y < room.y + room.height) {
        let x = room.x;
        while (x < room.x + room.width) {
            grid[y][x] = "floor";
            x = x + 1;
        }
        y = y + 1;
    }
}

// carves an L-shaped corridor between the centres of two rooms
function connectRooms(grid, roomA, roomB) {
    const centerA = getRoomCenter(roomA);
    const centerB = getRoomCenter(roomB);

    carveHorizontalCorridor(grid, centerA.y, centerA.x, centerB.x);
    carveVerticalCorridor(grid, centerB.x, centerA.y, centerB.y);
}

// carves a straight 2-tile-wide horizontal corridor along row y, from x1 to x2
function carveHorizontalCorridor(grid, y, x1, x2) {
    let start = x1;
    let end = x2;
    if (start > end) {
        start = x2;
        end = x1;
    }

    const gridHeight = grid.length;
    let x = start;
    while (x <= end) {
        grid[y][x] = "floor";
        if (y + 1 < gridHeight) {
            grid[y + 1][x] = "floor";
        }
        x = x + 1;
    }
}

// carves a straight 2-tile-wide vertical corridor along column x, from y1 to y2
function carveVerticalCorridor(grid, x, y1, y2) {
    let start = y1;
    let end = y2;
    if (start > end) {
        start = y2;
        end = y1;
    }

    const gridWidth = grid[0].length;
    let y = start;
    while (y <= end) {
        grid[y][x] = "floor";
        if (x + 1 < gridWidth) {
            grid[y][x + 1] = "floor";
        }
        y = y + 1;
    }
}

// returns the tile coordinates at the middle of a room
function getRoomCenter(room) {
    return {
        x: Math.floor(room.x + room.width / 2),
        y: Math.floor(room.y + room.height / 2)
    };
}

export { generateDungeon, getRoomCenter };