// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
const game = {
    player: {
        x: 400,
        y: 300,
        size: 20,
        speed: 3,
        pickaxeLevel: 1,
        axeLevel: 1,
        angle: 0,
        walkCycle: 0,
        isMoving: false
    },
    inventory: {
        stone: 0,
        ironOre: 0,
        goldOre: 0,
        diamondOre: 0,
        ironBar: 0,
        goldBar: 0,
        diamondBar: 0,
        wood: 0,
        ironWood: 0,
        goldWood: 0,
        diamondWood: 0
    },
    keys: {},
    world: {
        rocks: [],
        trees: [],
        smelter: null,
        anvil: null
    }
};

// Resource types and their properties
const RESOURCES = {
    stone: { color: '#7f8c8d', tier: 1, name: 'Stone' },
    ironOre: { color: '#95a5a6', tier: 2, name: 'Iron Ore' },
    goldOre: { color: '#f39c12', tier: 3, name: 'Gold Ore' },
    diamondOre: { color: '#3498db', tier: 4, name: 'Diamond Ore' },
    wood: { color: '#8b4513', tier: 1, name: 'Wood' },
    ironWood: { color: '#a0826d', tier: 2, name: 'Iron Wood' },
    goldWood: { color: '#cd853f', tier: 3, name: 'Gold Wood' },
    diamondWood: { color: '#4169e1', tier: 4, name: 'Diamond Wood' }
};

// Generate random world
function generateWorld() {
    // Place smelter and anvil
    game.world.smelter = { x: 100, y: 100, size: 40 };
    game.world.anvil = { x: 700, y: 100, size: 40 };

    // Generate rocks
    const rockTypes = ['stone', 'ironOre', 'goldOre', 'diamondOre'];
    for (let i = 0; i < 30; i++) {
        const type = rockTypes[Math.floor(Math.random() * rockTypes.length)];
        game.world.rocks.push({
            x: Math.random() * (canvas.width - 60) + 30,
            y: Math.random() * (canvas.height - 200) + 150,
            size: 25,
            type: type,
            tier: RESOURCES[type].tier
        });
    }

    // Generate trees
    const treeTypes = ['wood', 'ironWood', 'goldWood', 'diamondWood'];
    for (let i = 0; i < 25; i++) {
        const type = treeTypes[Math.floor(Math.random() * treeTypes.length)];
        game.world.trees.push({
            x: Math.random() * (canvas.width - 60) + 30,
            y: Math.random() * (canvas.height - 200) + 150,
            size: 30,
            type: type,
            tier: RESOURCES[type].tier
        });
    }
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
    game.keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
    game.keys[e.key.toLowerCase()] = false;
});

// Mouse click for mining/chopping
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check if clicking a rock
    game.world.rocks.forEach((rock, index) => {
        const dist = Math.hypot(clickX - rock.x, clickY - rock.y);
        if (dist < rock.size) {
            if (game.player.pickaxeLevel >= rock.tier) {
                game.inventory[rock.type]++;
                game.world.rocks.splice(index, 1);
            } else {
                alert(`You need a level ${rock.tier} pickaxe to mine this!`);
            }
        }
    });

    // Check if clicking a tree
    game.world.trees.forEach((tree, index) => {
        const dist = Math.hypot(clickX - tree.x, clickY - tree.y);
        if (dist < tree.size) {
            if (game.player.axeLevel >= tree.tier) {
                game.inventory[tree.type]++;
                game.world.trees.splice(index, 1);
            } else {
                alert(`You need a level ${tree.tier} axe to chop this!`);
            }
        }
    });

    // Check if clicking smelter
    const smelter = game.world.smelter;
    const smelterDist = Math.hypot(clickX - smelter.x, clickY - smelter.y);
    if (smelterDist < smelter.size) {
        openSmelter();
    }

    // Check if clicking anvil
    const anvil = game.world.anvil;
    const anvilDist = Math.hypot(clickX - anvil.x, clickY - anvil.y);
    if (anvilDist < anvil.size) {
        openAnvil();
    }
});

// Smelter system
function openSmelter() {
    let message = 'SMELTER - Smelt ores into bars:\n\n';

    if (game.inventory.ironOre > 0) {
        message += `1. Smelt Iron Ore (${game.inventory.ironOre} available)\n`;
    }
    if (game.inventory.goldOre > 0) {
        message += `2. Smelt Gold Ore (${game.inventory.goldOre} available)\n`;
    }
    if (game.inventory.diamondOre > 0) {
        message += `3. Smelt Diamond Ore (${game.inventory.diamondOre} available)\n`;
    }

    const choice = prompt(message + '\nEnter number to smelt (or cancel):');

    if (choice === '1' && game.inventory.ironOre > 0) {
        game.inventory.ironOre--;
        game.inventory.ironBar++;
    } else if (choice === '2' && game.inventory.goldOre > 0) {
        game.inventory.goldOre--;
        game.inventory.goldBar++;
    } else if (choice === '3' && game.inventory.diamondOre > 0) {
        game.inventory.diamondOre--;
        game.inventory.diamondBar++;
    }
}

// Anvil crafting system
function openAnvil() {
    let message = 'ANVIL - Craft better tools:\n\n';
    message += 'PICKAXES:\n';

    if (game.player.pickaxeLevel === 1) {
        message += `1. Iron Pickaxe (Need: 3 Iron Bars, 2 Wood)\n`;
    }
    if (game.player.pickaxeLevel === 2) {
        message += `2. Gold Pickaxe (Need: 3 Gold Bars, 2 Iron Wood)\n`;
    }
    if (game.player.pickaxeLevel === 3) {
        message += `3. Diamond Pickaxe (Need: 3 Diamond Bars, 2 Gold Wood)\n`;
    }

    message += '\nAXES:\n';

    if (game.player.axeLevel === 1) {
        message += `4. Iron Axe (Need: 2 Iron Bars, 1 Wood)\n`;
    }
    if (game.player.axeLevel === 2) {
        message += `5. Gold Axe (Need: 2 Gold Bars, 1 Iron Wood)\n`;
    }
    if (game.player.axeLevel === 3) {
        message += `6. Diamond Axe (Need: 2 Diamond Bars, 1 Gold Wood)\n`;
    }

    const choice = prompt(message + '\nEnter number to craft (or cancel):');

    // Craft pickaxes
    if (choice === '1' && game.player.pickaxeLevel === 1 &&
        game.inventory.ironBar >= 3 && game.inventory.wood >= 2) {
        game.inventory.ironBar -= 3;
        game.inventory.wood -= 2;
        game.player.pickaxeLevel = 2;
        alert('Iron Pickaxe crafted!');
    } else if (choice === '2' && game.player.pickaxeLevel === 2 &&
        game.inventory.goldBar >= 3 && game.inventory.ironWood >= 2) {
        game.inventory.goldBar -= 3;
        game.inventory.ironWood -= 2;
        game.player.pickaxeLevel = 3;
        alert('Gold Pickaxe crafted!');
    } else if (choice === '3' && game.player.pickaxeLevel === 3 &&
        game.inventory.diamondBar >= 3 && game.inventory.goldWood >= 2) {
        game.inventory.diamondBar -= 3;
        game.inventory.goldWood -= 2;
        game.player.pickaxeLevel = 4;
        alert('Diamond Pickaxe crafted! MAX LEVEL!');
    }

    // Craft axes
    if (choice === '4' && game.player.axeLevel === 1 &&
        game.inventory.ironBar >= 2 && game.inventory.wood >= 1) {
        game.inventory.ironBar -= 2;
        game.inventory.wood -= 1;
        game.player.axeLevel = 2;
        alert('Iron Axe crafted!');
    } else if (choice === '5' && game.player.axeLevel === 2 &&
        game.inventory.goldBar >= 2 && game.inventory.ironWood >= 1) {
        game.inventory.goldBar -= 2;
        game.inventory.ironWood -= 1;
        game.player.axeLevel = 3;
        alert('Gold Axe crafted!');
    } else if (choice === '6' && game.player.axeLevel === 3 &&
        game.inventory.diamondBar >= 2 && game.inventory.goldWood >= 1) {
        game.inventory.diamondBar -= 2;
        game.inventory.goldWood -= 1;
        game.player.axeLevel = 4;
        alert('Diamond Axe crafted! MAX LEVEL!');
    }
}

// Update player position
function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (game.keys['w']) dy -= game.player.speed;
    if (game.keys['s']) dy += game.player.speed;
    if (game.keys['a']) dx -= game.player.speed;
    if (game.keys['d']) dx += game.player.speed;

    // Update position
    game.player.x += dx;
    game.player.y += dy;

    // Check if moving and update animation
    if (dx !== 0 || dy !== 0) {
        game.player.isMoving = true;
        game.player.walkCycle += 0.2;

        // Calculate angle based on movement direction
        game.player.angle = Math.atan2(dy, dx);
    } else {
        game.player.isMoving = false;
        game.player.walkCycle = 0;
    }

    // Keep player in bounds
    game.player.x = Math.max(game.player.size, Math.min(canvas.width - game.player.size, game.player.x));
    game.player.y = Math.max(game.player.size, Math.min(canvas.height - game.player.size, game.player.y));
}

// Render everything
function render() {
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw smelter
    const smelter = game.world.smelter;
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(smelter.x - smelter.size/2, smelter.y - smelter.size/2, smelter.size, smelter.size);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(smelter.x - smelter.size/4, smelter.y - smelter.size/4, smelter.size/2, smelter.size/2);
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SMELTER', smelter.x, smelter.y + smelter.size);

    // Draw anvil
    const anvil = game.world.anvil;
    ctx.fillStyle = '#34495e';
    ctx.fillRect(anvil.x - anvil.size/2, anvil.y - anvil.size/2, anvil.size, anvil.size);
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(anvil.x - anvil.size/3, anvil.y - anvil.size/3, anvil.size * 0.66, anvil.size * 0.66);
    ctx.fillStyle = '#fff';
    ctx.fillText('ANVIL', anvil.x, anvil.y + anvil.size);

    // Draw rocks
    game.world.rocks.forEach(rock => {
        ctx.fillStyle = RESOURCES[rock.type].color;
        ctx.beginPath();
        ctx.arc(rock.x, rock.y, rock.size, 0, Math.PI * 2);
        ctx.fill();

        // Draw darker outline
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Draw trees
    game.world.trees.forEach(tree => {
        // Trunk
        ctx.fillStyle = RESOURCES[tree.type].color;
        ctx.fillRect(tree.x - 5, tree.y - 10, 10, 20);

        // Leaves (triangle)
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.moveTo(tree.x, tree.y - 25);
        ctx.lineTo(tree.x - 15, tree.y + 5);
        ctx.lineTo(tree.x + 15, tree.y + 5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Draw player with animation
    ctx.save();
    ctx.translate(game.player.x, game.player.y);

    // Add bobbing effect when walking
    const bobOffset = game.player.isMoving ? Math.sin(game.player.walkCycle) * 2 : 0;
    ctx.translate(0, bobOffset);

    // Rotate to face movement direction
    if (game.player.isMoving) {
        ctx.rotate(game.player.angle);
    }

    // Draw body (main circle)
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.arc(0, 0, game.player.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d35400';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw face direction indicator
    ctx.fillStyle = '#d35400';
    ctx.beginPath();
    ctx.arc(game.player.size * 0.4, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    // Draw cowboy hat
    // Hat brim
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(0, -game.player.size * 0.7, game.player.size * 0.9, game.player.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hat crown
    ctx.fillStyle = '#A0522D';
    ctx.beginPath();
    ctx.ellipse(0, -game.player.size * 1.0, game.player.size * 0.5, game.player.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hat band
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -game.player.size * 0.85, game.player.size * 0.5, game.player.size * 0.15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Draw animated legs
    if (game.player.isMoving) {
        const legSwing = Math.sin(game.player.walkCycle) * 0.3;

        // Left leg
        ctx.strokeStyle = '#d35400';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-5, game.player.size * 0.5);
        ctx.lineTo(-5 + legSwing * 15, game.player.size * 0.5 + 10);
        ctx.stroke();

        // Right leg
        ctx.beginPath();
        ctx.moveTo(5, game.player.size * 0.5);
        ctx.lineTo(5 - legSwing * 15, game.player.size * 0.5 + 10);
        ctx.stroke();
    } else {
        // Standing legs
        ctx.strokeStyle = '#d35400';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-5, game.player.size * 0.5);
        ctx.lineTo(-5, game.player.size * 0.5 + 8);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(5, game.player.size * 0.5);
        ctx.lineTo(5, game.player.size * 0.5 + 8);
        ctx.stroke();
    }

    ctx.restore();

    // Update UI
    updateUI();
}

// Update inventory and tool display
function updateUI() {
    const inventoryDiv = document.getElementById('inventory-display');
    inventoryDiv.innerHTML = `
        Stone: ${game.inventory.stone} | Iron Ore: ${game.inventory.ironOre} | Gold Ore: ${game.inventory.goldOre} | Diamond Ore: ${game.inventory.diamondOre}<br>
        Iron Bar: ${game.inventory.ironBar} | Gold Bar: ${game.inventory.goldBar} | Diamond Bar: ${game.inventory.diamondBar}<br>
        Wood: ${game.inventory.wood} | Iron Wood: ${game.inventory.ironWood} | Gold Wood: ${game.inventory.goldWood} | Diamond Wood: ${game.inventory.diamondWood}
    `;

    const toolDiv = document.getElementById('tool-display');
    const pickaxeNames = ['Stone', 'Iron', 'Gold', 'Diamond'];
    const axeNames = ['Stone', 'Iron', 'Gold', 'Diamond'];
    toolDiv.innerHTML = `
        Pickaxe: ${pickaxeNames[game.player.pickaxeLevel - 1]} (Level ${game.player.pickaxeLevel})<br>
        Axe: ${axeNames[game.player.axeLevel - 1]} (Level ${game.player.axeLevel})
    `;
}

// Game loop
function gameLoop() {
    updatePlayer();
    render();
    requestAnimationFrame(gameLoop);
}

// Start the game
generateWorld();
gameLoop();
