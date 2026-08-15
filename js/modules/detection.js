// detection.js
// Vision-based awareness check for monster.js

// checks whether monster has a clear, unobstructed line of sight to
// player, within visionRange
function canSeePlayer(monster, player, grid, visionRange) {
    const dx = player.x - monster.x;
    const dy = player.y - monster.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > visionRange) {
        return false;
    }

    const steps = Math.ceil(distance);
    const stepX = dx / steps;
    const stepY = dy / steps;

    let checkX = monster.x;
    let checkY = monster.y;

    let i = 0;
    while (i < steps) {
        checkX = checkX + stepX;
        checkY = checkY + stepY;

        const tileX = Math.floor(checkX);
        const tileY = Math.floor(checkY);

        if (isWallTile(grid, tileX, tileY)) {
            return false;
        }

        i = i + 1;
    }

    return true;
}

// steps along the line of sight one tile at a time, checking if any wall blocks it
function isWallTile(grid, tileX, tileY) {
    if (tileY < 0 || tileY >= grid.length) {
        return true;
    }
    if (tileX < 0 || tileX >= grid[0].length) {
        return true;
    }
    if (grid[tileY][tileX] === "wall") {
        return true;
    } else {
        return false;
    }
}

export { canSeePlayer };