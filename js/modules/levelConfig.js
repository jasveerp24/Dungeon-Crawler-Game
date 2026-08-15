// levelConfig.js
// The five levels and their difficulty settings, read by gameState.js.

const levelConfig = [
    {
        level: 1,
        roomCount: 4,
        monsterCount: 1,
        monsterSpeed: 1.5,
        visionRange: 4,
        keysNeeded: 1
    },
    {
        level: 2,
        roomCount: 6,
        monsterCount: 2,
        monsterSpeed: 1.8,
        visionRange: 5,
        keysNeeded: 1
    },
    {
        level: 3,
        roomCount: 8,
        monsterCount: 3,
        monsterSpeed: 2,
        visionRange: 6,
        keysNeeded: 2
    },
    {
        level: 4,
        roomCount: 10,
        monsterCount: 4,
        monsterSpeed: 2,
        visionRange: 6.5,
        keysNeeded: 3,
    },
    {
        level: 5,
        roomCount: 12,
        monsterCount: 4,
        monsterSpeed: 2.325,
        visionRange: 7,
        keysNeeded: 4,
    }
];

export { levelConfig };