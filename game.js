const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const gameOverDiv = document.getElementById('gameOver');
const gameOverText = document.getElementById('gameOverText');
const finalScoreElement = document.getElementById('finalScore');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

const CELL_SIZE = 28;
const ROWS = 20;
const COLS = 20;

// 地图: 0=路径+豆子, 1=墙, 2=路径(无豆子), 3=能量豆
const maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,3,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,3,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,2,1,1,2,1,1,1,0,1,1,1,1],
    [1,1,1,1,0,1,2,2,2,2,2,2,2,2,1,0,1,1,1,1],
    [1,1,1,1,0,2,2,1,1,2,2,1,1,2,2,0,1,1,1,1],
    [2,2,2,2,0,2,2,1,2,2,2,2,1,2,2,0,2,2,2,2],
    [1,1,1,1,0,2,2,1,1,1,1,1,1,2,2,0,1,1,1,1],
    [1,1,1,1,0,1,2,2,2,2,2,2,2,2,1,0,1,1,1,1],
    [1,1,1,1,0,1,2,1,1,1,1,1,1,2,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,3,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,3,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

let gameState = {
    score: 0,
    lives: 3,
    dotsRemaining: 0,
    powerMode: false,
    powerModeTimer: 0,
    gameRunning: false,
    gamePaused: false
};

// 吃豆人
let pacman = {
    x: 1,
    y: 1,
    direction: 'right',
    nextDirection: 'right',
    mouthOpen: true,
    mouthAngle: 0
};

// 幽灵
let ghosts = [
    { x: 9, y: 9, color: '#FF0000', direction: 'left', name: 'blinky' },
    { x: 10, y: 9, color: '#FFB8FF', direction: 'right', name: 'pinky' },
    { x: 9, y: 10, color: '#00FFFF', direction: 'up', name: 'inky' },
    { x: 10, y: 10, color: '#FFB851', direction: 'down', name: 'clyde' }
];

const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
};

// 初始化游戏
function initGame() {
    pacman = { x: 1, y: 1, direction: 'right', nextDirection: 'right', mouthOpen: true, mouthAngle: 0 };
    ghosts = [
        { x: 9, y: 9, color: '#FF0000', direction: 'left', name: 'blinky' },
        { x: 10, y: 9, color: '#FFB8FF', direction: 'right', name: 'pinky' },
        { x: 9, y: 10, color: '#00FFFF', direction: 'up', name: 'inky' },
        { x: 10, y: 10, color: '#FFB851', direction: 'down', name: 'clyde' }
    ];

    gameState.score = 0;
    gameState.lives = 3;
    gameState.powerMode = false;
    gameState.powerModeTimer = 0;
    gameState.gameRunning = true;
    gameState.gamePaused = false;

    // 计算豆子数量
    gameState.dotsRemaining = 0;
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (maze[row][col] === 0 || maze[row][col] === 3) {
                gameState.dotsRemaining++;
            }
        }
    }

    gameOverDiv.classList.add('hidden');
    updateUI();
}

// 绘制迷宫
function drawMaze() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const cell = maze[row][col];
            const x = col * CELL_SIZE;
            const y = row * CELL_SIZE;

            if (cell === 1) {
                // 墙
                ctx.fillStyle = '#0000FF';
                ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
                ctx.strokeStyle = '#4444FF';
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);
            } else if (cell === 0) {
                // 豆子
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, 3, 0, Math.PI * 2);
                ctx.fill();
            } else if (cell === 3) {
                // 能量豆
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}

// 绘制吃豆人
function drawPacman() {
    const x = pacman.x * CELL_SIZE + CELL_SIZE / 2;
    const y = pacman.y * CELL_SIZE + CELL_SIZE / 2;
    const radius = CELL_SIZE / 2 - 2;

    // 嘴巴动画
    pacman.mouthAngle += 0.1;
    const mouthSize = Math.abs(Math.sin(pacman.mouthAngle)) * 0.3;

    ctx.fillStyle = '#FFFF00';
    ctx.beginPath();

    let startAngle, endAngle;
    switch (pacman.direction) {
        case 'right':
            startAngle = mouthSize;
            endAngle = Math.PI * 2 - mouthSize;
            break;
        case 'left':
            startAngle = Math.PI + mouthSize;
            endAngle = Math.PI - mouthSize;
            break;
        case 'up':
            startAngle = Math.PI * 1.5 + mouthSize;
            endAngle = Math.PI * 1.5 - mouthSize;
            break;
        case 'down':
            startAngle = Math.PI * 0.5 + mouthSize;
            endAngle = Math.PI * 0.5 - mouthSize;
            break;
    }

    ctx.arc(x, y, radius, startAngle, endAngle);
    ctx.lineTo(x, y);
    ctx.fill();
}

// 绘制幽灵
function drawGhost(ghost) {
    const x = ghost.x * CELL_SIZE + CELL_SIZE / 2;
    const y = ghost.y * CELL_SIZE + CELL_SIZE / 2;
    const radius = CELL_SIZE / 2 - 2;

    if (gameState.powerMode) {
        ctx.fillStyle = '#0000FF';
    } else {
        ctx.fillStyle = ghost.color;
    }

    // 身体
    ctx.beginPath();
    ctx.arc(x, y - 2, radius, Math.PI, 0);
    ctx.lineTo(x + radius, y + radius);
    ctx.lineTo(x + radius - 4, y + radius - 4);
    ctx.lineTo(x + radius - 8, y + radius);
    ctx.lineTo(x - radius + 8, y + radius);
    ctx.lineTo(x - radius + 4, y + radius - 4);
    ctx.lineTo(x - radius, y + radius);
    ctx.closePath();
    ctx.fill();

    // 眼睛
    if (!gameState.powerMode) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(x - 4, y - 4, 3, 0, Math.PI * 2);
        ctx.arc(x + 4, y - 4, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(x - 4, y - 4, 1.5, 0, Math.PI * 2);
        ctx.arc(x + 4, y - 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 检查是否可以移动到指定位置
function canMove(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) {
        return false;
    }
    return maze[y][x] !== 1;
}

// 移动吃豆人
function movePacman() {
    const dir = directions[pacman.nextDirection];
    const newX = pacman.x + dir.x;
    const newY = pacman.y + dir.y;

    if (canMove(newX, newY)) {
        pacman.direction = pacman.nextDirection;
        pacman.x = newX;
        pacman.y = newY;
    } else {
        const currentDir = directions[pacman.direction];
        const continueX = pacman.x + currentDir.x;
        const continueY = pacman.y + currentDir.y;

        if (canMove(continueX, continueY)) {
            pacman.x = continueX;
            pacman.y = continueY;
        }
    }

    // 边界穿越
    if (pacman.x < 0) pacman.x = COLS - 1;
    if (pacman.x >= COLS) pacman.x = 0;

    // 吃豆子
    if (maze[pacman.y][pacman.x] === 0) {
        maze[pacman.y][pacman.x] = 2;
        gameState.score += 10;
        gameState.dotsRemaining--;

        if (gameState.dotsRemaining === 0) {
            winGame();
        }
    } else if (maze[pacman.y][pacman.x] === 3) {
        maze[pacman.y][pacman.x] = 2;
        gameState.score += 50;
        gameState.dotsRemaining--;
        gameState.powerMode = true;
        gameState.powerModeTimer = 100;
    }
}

// 移动幽灵
function moveGhost(ghost) {
    const possibleDirections = [];

    for (let dir in directions) {
        const newX = ghost.x + directions[dir].x;
        const newY = ghost.y + directions[dir].y;

        if (canMove(newX, newY)) {
            possibleDirections.push(dir);
        }
    }

    if (possibleDirections.length > 0) {
        if (!gameState.powerMode && Math.random() < 0.7) {
            // 追逐吃豆人
            const dx = pacman.x - ghost.x;
            const dy = pacman.y - ghost.y;

            let preferredDir;
            if (Math.abs(dx) > Math.abs(dy)) {
                preferredDir = dx > 0 ? 'right' : 'left';
            } else {
                preferredDir = dy > 0 ? 'down' : 'up';
            }

            if (possibleDirections.includes(preferredDir)) {
                ghost.direction = preferredDir;
            } else {
                ghost.direction = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
            }
        } else {
            // 随机移动
            ghost.direction = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
        }

        ghost.x += directions[ghost.direction].x;
        ghost.y += directions[ghost.direction].y;
    }

    // 边界穿越
    if (ghost.x < 0) ghost.x = COLS - 1;
    if (ghost.x >= COLS) ghost.x = 0;
}

// 检查碰撞
function checkCollisions() {
    for (let ghost of ghosts) {
        if (pacman.x === ghost.x && pacman.y === ghost.y) {
            if (gameState.powerMode) {
                // 吃掉幽灵
                gameState.score += 200;
                ghost.x = 9 + Math.floor(Math.random() * 2);
                ghost.y = 9 + Math.floor(Math.random() * 2);
            } else {
                // 失去一条生命
                loseLife();
            }
        }
    }
}

// 失去生命
function loseLife() {
    gameState.lives--;

    if (gameState.lives <= 0) {
        gameOver(false);
    } else {
        pacman.x = 1;
        pacman.y = 1;
        pacman.direction = 'right';
        pacman.nextDirection = 'right';
    }
}

// 游戏胜利
function winGame() {
    gameOver(true);
}

// 游戏结束
function gameOver(won) {
    gameState.gameRunning = false;
    gameOverText.textContent = won ? '恭喜你赢了!' : '游戏结束';
    finalScoreElement.textContent = gameState.score;
    gameOverDiv.classList.remove('hidden');
}

// 更新UI
function updateUI() {
    scoreElement.textContent = gameState.score;
    livesElement.textContent = gameState.lives;
}

// 游戏循环
let lastTime = 0;
const MOVE_INTERVAL = 150;

function gameLoop(currentTime) {
    if (!gameState.gameRunning) return;

    const deltaTime = currentTime - lastTime;

    if (deltaTime >= MOVE_INTERVAL) {
        lastTime = currentTime;

        // 清空画布
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制
        drawMaze();
        drawPacman();
        ghosts.forEach(drawGhost);

        // 更新
        movePacman();
        ghosts.forEach(moveGhost);
        checkCollisions();

        if (gameState.powerMode) {
            gameState.powerModeTimer--;
            if (gameState.powerModeTimer <= 0) {
                gameState.powerMode = false;
            }
        }

        updateUI();
    }

    requestAnimationFrame(gameLoop);
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    if (!gameState.gameRunning) return;

    switch (e.key) {
        case 'ArrowUp':
            pacman.nextDirection = 'up';
            e.preventDefault();
            break;
        case 'ArrowDown':
            pacman.nextDirection = 'down';
            e.preventDefault();
            break;
        case 'ArrowLeft':
            pacman.nextDirection = 'left';
            e.preventDefault();
            break;
        case 'ArrowRight':
            pacman.nextDirection = 'right';
            e.preventDefault();
            break;
    }
});

// 按钮事件
startBtn.addEventListener('click', () => {
    if (!gameState.gameRunning) {
        initGame();
        requestAnimationFrame(gameLoop);
    }
});

restartBtn.addEventListener('click', () => {
    // 重置迷宫
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (maze[row][col] === 2) {
                if ((row === 3 || row === 16) && (col === 1 || col === 18)) {
                    maze[row][col] = 3;
                } else if (row !== 0 && row !== 19 && col !== 0 && col !== 19) {
                    if (maze[row][col] !== 1) {
                        maze[row][col] = 0;
                    }
                }
            }
        }
    }

    // 手动恢复一些豆子位置
    const dotsPositions = [
        [1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7],[1,8],
        [2,1],[2,8],[3,1],[3,8],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6],[4,7],[4,8]
    ];

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (maze[row][col] === 2 && row > 0 && row < 19 && col > 0 && col < 19) {
                if (maze[row][col+1] !== 1 || maze[row][col-1] !== 1 ||
                    maze[row+1][col] !== 1 || maze[row-1][col] !== 1) {
                    if (!((row >= 7 && row <= 13) && (col >= 7 && col <= 12))) {
                        maze[row][col] = 0;
                    }
                }
            }
        }
    }

    initGame();
    requestAnimationFrame(gameLoop);
});

// 初始绘制
ctx.fillStyle = '#000';
ctx.fillRect(0, 0, canvas.width, canvas.height);
drawMaze();
