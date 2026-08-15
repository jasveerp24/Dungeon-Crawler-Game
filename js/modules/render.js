// render.js
// All canvas drawing lives here.

// 30px so it divides evenly into the 780x540 canvas: 26 columns, 18 rows.
const TILE_SIZE = 30;
const VISION_CONE_ANGLE = Math.PI / 3;

// draws every tile in the grid, floor and wall, plus stars/border on walls
function drawGrid(ctx, grid) {
    let row = 0;
    while (row < grid.length) {
        let col = 0;
        while (col < grid[row].length) {
            const tile = grid[row][col];

            if (tile === "wall") {
                ctx.fillStyle = "#222222";
            } else {
                ctx.fillStyle = "#9e9e96";
            }

            ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);

            if (tile === "wall") {
                drawStars(ctx, row, col);
                drawWallBorder(ctx, grid, row, col);
            }

            col = col + 1;
        }
        row = row + 1;
    }
}

// draws a small fixed cluster of star dots on a single wall tile
function drawStars(ctx, row, col) {
    const left = col * TILE_SIZE;
    const top = row * TILE_SIZE;
    const starCount = 3;

    let s = 0;
    while (s < starCount) {
        // seed comes from tile position, not time, so stars stay fixed
        // instead of jumping to new spots every frame
        const seed = row * 92837 + col * 68917 + s * 4327;
        const starX = left + randomFromSeed(seed) * TILE_SIZE;
        const starY = top + randomFromSeed(seed + 1) * TILE_SIZE;
        const starSize = 0.5 + randomFromSeed(seed + 2) * 1;

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(starX, starY, starSize, 0, Math.PI * 2);
        ctx.fill();

        s = s + 1;
    }
}

// turns a seed number into a repeatable pseudo-random value between 0 and 1
function randomFromSeed(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
}

// draws a border line on each edge of a wall tile that touches floor
function drawWallBorder(ctx, grid, row, col) {
    const left = col * TILE_SIZE;
    const top = row * TILE_SIZE;

    ctx.strokeStyle = "#5c3a21";
    ctx.lineWidth = 4;

    // only borders edges touching floor, so two adjacent walls read as
    // one solid block instead of two separately bordered ones
    if (isFloorOrEdge(grid, row, col - 1)) {
        drawLine(ctx, left, top, left, top + TILE_SIZE);
    }
    if (isFloorOrEdge(grid, row, col + 1)) {
        drawLine(ctx, left + TILE_SIZE, top, left + TILE_SIZE, top + TILE_SIZE);
    }
    if (isFloorOrEdge(grid, row - 1, col)) {
        drawLine(ctx, left, top, left + TILE_SIZE, top);
    }
    if (isFloorOrEdge(grid, row + 1, col)) {
        drawLine(ctx, left, top + TILE_SIZE, left + TILE_SIZE, top + TILE_SIZE);
    }
}

// checks whether a tile is floor, or off the edge of the map entirely
function isFloorOrEdge(grid, row, col) {
    if (row < 0 || row >= grid.length) {
        return true;
    }
    if (col < 0 || col >= grid[row].length) {
        return true;
    }
    return grid[row][col] !== "wall";
}

// draws one straight stroked line between two points
function drawLine(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

// draws the player at its current position, fading it out while hidden
function drawPlayer(ctx, player) {
    const centerX = player.x * TILE_SIZE;
    const centerY = player.y * TILE_SIZE;
    const scale = TILE_SIZE / 32;

    // fades the player while hidden as a visible cue monsters can't
    // see them, reset straight after or later draws stay faded too
    if (player.isHidden) {
        ctx.globalAlpha = 0.35;
    }

    drawPlayerBody(ctx, centerX, centerY, scale);
    drawPlayerHead(ctx, centerX, centerY, scale);

    ctx.globalAlpha = 1;
}

// draws the player's torso and two small arms
function drawPlayerBody(ctx, centerX, centerY, scale) {
    ctx.fillStyle = "#2266cc";
    ctx.beginPath();
    ctx.moveTo(centerX - 8 * scale, centerY + 2 * scale);
    ctx.quadraticCurveTo(centerX - 11 * scale, centerY + 12 * scale, centerX - 6 * scale, centerY + 15 * scale);
    ctx.lineTo(centerX + 6 * scale, centerY + 15 * scale);
    ctx.quadraticCurveTo(centerX + 11 * scale, centerY + 12 * scale, centerX + 8 * scale, centerY + 2 * scale);
    ctx.closePath();
    ctx.fill();

    // little arms either side of the body
    ctx.fillStyle = "#3388ff";
    ctx.fillRect(centerX - 11 * scale, centerY + 3 * scale, 3 * scale, 8 * scale);
    ctx.fillRect(centerX + 8 * scale, centerY + 3 * scale, 3 * scale, 8 * scale);
}

// draws the player's head, hood, and two dot eyes
function drawPlayerHead(ctx, centerX, centerY, scale) {
    const headY = centerY - 6 * scale;
    const headRadius = 7 * scale;

    ctx.fillStyle = "#f0c8a0";
    ctx.beginPath();
    ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();

    // simple hood arc so the player reads as a character, not a face
    ctx.fillStyle = "#1a3d7a";
    ctx.beginPath();
    ctx.arc(centerX, headY, headRadius, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(centerX - 2.5 * scale, headY, 0.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + 2.5 * scale, headY, 0.8 * scale, 0, Math.PI * 2);
    ctx.fill();
}

// draws a monster coloured by its state, with a confusion mark if
// it's searching for a hidden player
function drawMonster(ctx, monster, player) {
    const centerX = monster.x * TILE_SIZE;
    const centerY = monster.y * TILE_SIZE;
    const bodyRadius = TILE_SIZE * 0.35;

    let bodyColor = "#33cc33";
    let spikeColor = "#248f24";
    if (monster.state === "alert") {
        bodyColor = "#e24b4a";
        spikeColor = "#a32d2d";
    } else if (monster.state === "search") {
        bodyColor = "#ef9f27";
        spikeColor = "#854f0b";
    }

    drawMonsterSpikes(ctx, centerX, centerY, bodyRadius, spikeColor);
    drawMonsterBody(ctx, centerX, centerY, bodyRadius, bodyColor);
    drawMonsterFace(ctx, centerX, centerY, bodyRadius, monster.state);

    // only shown for this specific case: searching while the player is hidden
    if (monster.state === "search" && player.isHidden) {
        drawConfusionMark(ctx, centerX, centerY, bodyRadius);
    }
}

// draws a small "??!" above a monster's head
function drawConfusionMark(ctx, centerX, centerY, bodyRadius) {
    const textX = centerX;
    const textY = centerY - bodyRadius * 2.1;

    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("??!", textX, textY);
}

// draws the two triangular spikes on top of a monster's body
function drawMonsterSpikes(ctx, centerX, centerY, bodyRadius, spikeColor) {
    ctx.fillStyle = spikeColor;

    ctx.beginPath();
    ctx.moveTo(centerX - bodyRadius * 0.9, centerY - bodyRadius * 0.6);
    ctx.lineTo(centerX - bodyRadius * 0.55, centerY - bodyRadius * 1.5);
    ctx.lineTo(centerX - bodyRadius * 0.2, centerY - bodyRadius * 0.6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(centerX + bodyRadius * 0.2, centerY - bodyRadius * 0.6);
    ctx.lineTo(centerX + bodyRadius * 0.55, centerY - bodyRadius * 1.5);
    ctx.lineTo(centerX + bodyRadius * 0.9, centerY - bodyRadius * 0.6);
    ctx.closePath();
    ctx.fill();
}

// draws the monster's main body as a filled ellipse
function drawMonsterBody(ctx, centerX, centerY, bodyRadius, bodyColor) {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, bodyRadius, bodyRadius * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
}

// draws the monster's eyes and mouth, sharper angry mouth while alert
function drawMonsterFace(ctx, centerX, centerY, bodyRadius, state) {
    const eyeOffsetX = bodyRadius * 0.4;
    const eyeY = centerY - bodyRadius * 0.05;
    const eyeRadius = bodyRadius * 0.28;
    const pupilRadius = bodyRadius * 0.12;

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(centerX - eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(centerX - eyeOffsetX, eyeY, pupilRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + eyeOffsetX, eyeY, pupilRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (state === "alert") {
        // sharper, angrier mouth curve while chasing
        ctx.moveTo(centerX - bodyRadius * 0.35, eyeY + bodyRadius * 0.55);
        ctx.quadraticCurveTo(centerX, eyeY + bodyRadius * 0.3, centerX + bodyRadius * 0.35, eyeY + bodyRadius * 0.55);
    } else {
        ctx.moveTo(centerX - bodyRadius * 0.35, eyeY + bodyRadius * 0.45);
        ctx.quadraticCurveTo(centerX, eyeY + bodyRadius * 0.65, centerX + bodyRadius * 0.35, eyeY + bodyRadius * 0.45);
    }
    ctx.stroke();
}

// draws a translucent vision cone, red while alert, yellow otherwise
function drawVisionCone(ctx, monster) {
    const centerX = monster.x * TILE_SIZE;
    const centerY = monster.y * TILE_SIZE;
    const radius = monster.visionRange * TILE_SIZE;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, monster.facingAngle - VISION_CONE_ANGLE / 2, monster.facingAngle + VISION_CONE_ANGLE / 2);
    ctx.closePath();

    if (monster.state === "alert") {
        ctx.fillStyle = "rgba(255, 0, 0, 0.25)";
    } else {
        ctx.fillStyle = "rgba(255, 255, 0, 0.15)";
    }
    ctx.fill();
}

// draws every key that hasn't been collected yet
function drawKeys(ctx, keys) {
    let i = 0;
    while (i < keys.length) {
        const key = keys[i];
        if (!key.collected) {
            const centerX = key.x * TILE_SIZE;
            const centerY = key.y * TILE_SIZE;
            drawKeyShape(ctx, centerX, centerY);
        }
        i = i + 1;
    }
}

// draws one key rotated diagonally, combining the shaft, teeth and bow below
function drawKeyShape(ctx, centerX, centerY) {
    const bowRadius = TILE_SIZE * 0.12;
    const bowThickness = TILE_SIZE * 0.09;
    const shaftLength = TILE_SIZE * 0.36;
    const shaftThickness = TILE_SIZE * 0.07;
    const angle = -Math.PI / 4;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(angle);
    ctx.lineJoin = "round";

    // drawn flat pointing right from here, rotate() above turns it diagonal
    drawKeyShaft(ctx, bowRadius, shaftLength, shaftThickness);
    drawKeyTeeth(ctx, bowRadius, shaftLength, shaftThickness);
    drawKeyBow(ctx, bowRadius, bowThickness);

    ctx.restore();
}

// draws the circular ring end of the key
function drawKeyBow(ctx, bowRadius, bowThickness) {
    ctx.strokeStyle = "#e5da0b";
    ctx.lineWidth = bowThickness;
    ctx.beginPath();
    ctx.arc(0, 0, bowRadius, 0, Math.PI * 2);
    ctx.stroke();
}

// draws the straight shaft connecting the bow to the teeth
function drawKeyShaft(ctx, bowRadius, shaftLength, shaftThickness) {
    const startX = bowRadius * 0.6;

    ctx.fillStyle = "#e5da0b";
    ctx.fillRect(startX, -shaftThickness / 2, shaftLength, shaftThickness);
}

// draws the two notches near the tip of the key
function drawKeyTeeth(ctx, bowRadius, shaftLength, shaftThickness) {
    // teeth hang from the underside of the shaft near the tip, so they
    // read as clean notches rather than jagged specks
    const tipX = bowRadius * 0.6 + shaftLength;
    const toothWidth = shaftThickness * 0.6;
    const toothTop = shaftThickness / 2;

    ctx.fillStyle = "#e5da0b";
    ctx.fillRect(tipX - toothWidth * 3.2, toothTop, toothWidth, shaftThickness);
    ctx.fillRect(tipX - toothWidth * 1.6, toothTop, toothWidth, shaftThickness * 1.6);
}

// draws every extra-life heart pickup that hasn't been collected yet
function drawLives(ctx, lives) {
    let i = 0;
    while (i < lives.length) {
        const life = lives[i];
        if (!life.collected) {
            const centerX = life.x * TILE_SIZE;
            const centerY = life.y * TILE_SIZE;
            drawHeartShape(ctx, centerX, centerY);
        }
        i = i + 1;
    }
}

// draws one heart shape using two mirrored bezier curves
function drawHeartShape(ctx, centerX, centerY) {
    const size = TILE_SIZE * 0.24;

    ctx.fillStyle = "#e63950";
    ctx.beginPath();
    ctx.moveTo(centerX, centerY + size * 0.9);

    // left lobe, two control points per curve give a rounder shape
    // than a single quadratic curve can
    ctx.bezierCurveTo(
        centerX - size * 1.4, centerY - size * 0.1,
        centerX - size * 1.1, centerY - size * 1.1,
        centerX, centerY - size * 0.4
    );

    // right lobe, mirrored
    ctx.bezierCurveTo(
        centerX + size * 1.1, centerY - size * 1.1,
        centerX + size * 1.4, centerY - size * 0.1,
        centerX, centerY + size * 0.9
    );

    ctx.closePath();
    ctx.fill();
}

// draws every bush hiding spot on the current level
function drawHidingSpots(ctx, hidingSpots) {
    let i = 0;
    while (i < hidingSpots.length) {
        const spot = hidingSpots[i];
        const centerX = spot.x * TILE_SIZE;
        const centerY = spot.y * TILE_SIZE;
        drawBushShape(ctx, centerX, centerY);
        i = i + 1;
    }
}

// draws one bush as three overlapping circles
function drawBushShape(ctx, centerX, centerY) {
    const bumpRadius = TILE_SIZE * 0.22;

    ctx.fillStyle = "#3d7a3d";

    // three overlapping circles read as a rounded cluster, not a plain ball
    ctx.beginPath();
    ctx.arc(centerX - bumpRadius * 0.6, centerY + bumpRadius * 0.2, bumpRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX + bumpRadius * 0.6, centerY + bumpRadius * 0.2, bumpRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY - bumpRadius * 0.3, bumpRadius, 0, Math.PI * 2);
    ctx.fill();
}

// draws the level's booster pickup using the shape matching its type
function drawBooster(ctx, booster, boosterType) {
    if (booster === null || booster.collected) {
        return;
    }

    const centerX = booster.x * TILE_SIZE;
    const centerY = booster.y * TILE_SIZE;

    if (boosterType === "speed") {
        drawSpeedBoosterShape(ctx, centerX, centerY);
    } else if (boosterType === "invisibility") {
        drawInvisibilityBoosterShape(ctx, centerX, centerY);
    }
}

// draws the speed booster as a lightning bolt, one zigzag polygon
function drawSpeedBoosterShape(ctx, centerX, centerY) {
    const size = TILE_SIZE * 0.35;

    ctx.fillStyle = "#f4d03f";
    ctx.beginPath();
    ctx.moveTo(centerX + size * 0.1, centerY - size);
    ctx.lineTo(centerX - size * 0.5, centerY + size * 0.1);
    ctx.lineTo(centerX - size * 0.05, centerY + size * 0.1);
    ctx.lineTo(centerX - size * 0.3, centerY + size);
    ctx.lineTo(centerX + size * 0.5, centerY - size * 0.2);
    ctx.lineTo(centerX + size * 0.05, centerY - size * 0.2);
    ctx.closePath();
    ctx.fill();
}

// draws the invisibility booster as a ghost with a scalloped hem and two eyes
function drawInvisibilityBoosterShape(ctx, centerX, centerY) {
    const width = TILE_SIZE * 0.45;
    const height = TILE_SIZE * 0.55;
    const topY = centerY - height * 0.5;
    const bottomY = centerY + height * 0.5;

    ctx.fillStyle = "rgba(220, 230, 255, 0.85)";
    ctx.beginPath();

    // rounded dome for the top half of the ghost
    ctx.arc(centerX, topY + width * 0.5, width * 0.5, Math.PI, 0);

    // right side straight down to where the wavy hem starts
    ctx.lineTo(centerX + width * 0.5, bottomY - width * 0.25);

    // scalloped bottom edge, a zigzag of three bumps
    ctx.lineTo(centerX + width * 0.25, bottomY);
    ctx.lineTo(centerX, bottomY - width * 0.25);
    ctx.lineTo(centerX - width * 0.25, bottomY);
    ctx.lineTo(centerX - width * 0.5, bottomY - width * 0.25);

    ctx.closePath();
    ctx.fill();

    // two small eyes so the shape reads as a ghost, not a blob
    ctx.fillStyle = "#2a2a3a";
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.2, topY + width * 0.55, width * 0.09, width * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.2, topY + width * 0.55, width * 0.09, width * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
}

// draws one full frame in back-to-front order: dungeon, pickups, monsters, player
function renderFrame(ctx, gameState) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    drawGrid(ctx, gameState.grid);
    drawKeys(ctx, gameState.keys);
    drawLives(ctx, gameState.extraLives);
    drawHidingSpots(ctx, gameState.hidingSpots);
    drawBooster(ctx, gameState.boosterPickup, gameState.boosterType);
    drawExit(ctx, gameState.exit, gameState.player.keysCollected, gameState.keysNeeded);

    let i = 0;
    while (i < gameState.monsters.length) {
        drawVisionCone(ctx, gameState.monsters[i]);
        drawMonster(ctx, gameState.monsters[i], gameState.player);
        i = i + 1;
    }

    // blinks the player every 100ms while invincible after respawning
    const isInvincible = Date.now() < gameState.playerInvincibleUntil;
    const blinkOn = Math.floor(Date.now() / 100) % 2 === 0;

    if (!isInvincible || blinkOn) {
        drawPlayer(ctx, gameState.player);
    }
}

// draws the exit tile, green once enough keys are collected, grey otherwise
function drawExit(ctx, exit, keysCollected, keysNeeded) {
    // exit.x/y are stored as a tile centre, floor back down to the tile
    // index since fillRect needs the top-left corner
    const tileX = Math.floor(exit.x) * TILE_SIZE;
    const tileY = Math.floor(exit.y) * TILE_SIZE;

    if (keysCollected >= keysNeeded) {
        ctx.fillStyle = "#33ff88";
    } else {
        ctx.fillStyle = "#555555";
    }

    ctx.fillRect(tileX, tileY, TILE_SIZE, TILE_SIZE);
}

export { renderFrame, drawGrid, drawPlayer, drawMonster, drawVisionCone, drawKeys, drawExit, drawLives, drawHidingSpots, drawBooster, TILE_SIZE };