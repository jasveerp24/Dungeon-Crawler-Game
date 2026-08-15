// collision.js
// Shared collision checks used by both player.js and monster.js.

// checks whether an entity (with a given radius) is overlapping a wall tile
function isCollidingWithWall(entityX, entityY, grid, radius) {
    let checkRadius = 0;
    if (radius !== undefined) {
        checkRadius = radius;
    }

    if (checkRadius === 0) {
        return isPointOnWall(entityX, entityY, grid);
    }

    // checks all four corners of the entity's bounding box
    const corners = [
        { x: entityX - checkRadius, y: entityY - checkRadius },
        { x: entityX + checkRadius, y: entityY - checkRadius },
        { x: entityX - checkRadius, y: entityY + checkRadius },
        { x: entityX + checkRadius, y: entityY + checkRadius }
    ];

    let i = 0;
    while (i < corners.length) {
        if (isPointOnWall(corners[i].x, corners[i].y, grid)) {
            return true;
        }
        i = i + 1;
    }
    return false;
}

// entities can't walk off the map or through a wall tile
function isPointOnWall(entityX, entityY, grid) {
    const tileX = Math.floor(entityX);
    const tileY = Math.floor(entityY);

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

// checks whether the player and a monster are close enough to count as caught
function isCollidingWithMonster(player, monster, catchDistance) {
    const dx = monster.x - player.x;
    const dy = monster.y - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < catchDistance;
}

// checks whether the player is close enough to an item to collect it
function isCollidingWithItem(player, item, pickupDistance) {
    const dx = item.x - player.x;
    const dy = item.y - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < pickupDistance;
}

// checks whether the player is standing inside any hiding spot's radius
function isPlayerHidden(player, hidingSpots) {
    let i = 0;
    while (i < hidingSpots.length) {
        const spot = hidingSpots[i];
        const dx = player.x - spot.x;
        const dy = player.y - spot.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 0.5) {
            return true;
        }
        i = i + 1;
    }
    return false;
}

export { isCollidingWithWall, isCollidingWithMonster, isCollidingWithItem, isPlayerHidden };