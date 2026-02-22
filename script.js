const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const restartBtn = document.getElementById('restart');

const cellSize = 20;
const cells = canvas.width / cellSize;
const tickRate = 7; // board updates per second

let snake = [];
let direction = { x: 1, y: 0 };
let queuedTurn = { x: 1, y: 0 };
let food = { x: 5, y: 5 };
let score = 0;
let best = Number(localStorage.getItem('snake-best') || 0);
let lastTick = 0;
let gameOver = false;

bestEl.textContent = best;

const randomCell = () => Math.floor(Math.random() * cells);

function placeFood() {
    do {
        food = { x: randomCell(), y: randomCell() };
    } while (snake.some(node => node.x === food.x && node.y === food.y));
}

function resetGame() {
    snake = [
        { x: 8, y: 10 },
        { x: 7, y: 10 },
        { x: 6, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    queuedTurn = { ...direction };
    score = 0;
    gameOver = false;
    placeFood();
    updateScore();
}

function updateScore() {
    scoreEl.textContent = score;
    if (score > best) {
        best = score;
        bestEl.textContent = best;
        localStorage.setItem('snake-best', best);
    }
}

function handleTurn(x, y) {
    if (gameOver) return;
    const isOpposite = direction.x + x === 0 && direction.y + y === 0;
    if (!isOpposite) {
        queuedTurn = { x, y };
    }
}

window.addEventListener('keydown', (event) => {
    switch (event.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
            handleTurn(0, -1);
            break;
        case 'arrowdown':
        case 's':
            handleTurn(0, 1);
            break;
        case 'arrowleft':
        case 'a':
            handleTurn(-1, 0);
            break;
        case 'arrowright':
        case 'd':
            handleTurn(1, 0);
            break;
        case ' ':
            resetGame();
            break;
        default:
            break;
    }
});

restartBtn.addEventListener('click', resetGame);

function drawBoard() {
    ctx.fillStyle = '#031627';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // subtle grid for better spatial awareness
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= cells; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }
}

function drawSnake() {
    snake.forEach((segment, idx) => {
        const intensity = 0.5 + (idx / snake.length) * 0.5;
        ctx.fillStyle = `rgba(15, 217, 118, ${intensity})`;
        ctx.fillRect(segment.x * cellSize, segment.y * cellSize, cellSize - 1, cellSize - 1);
    });
}

function drawFood() {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.arc(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2,
        cellSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(3, 17, 29, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f2f5f7';
    ctx.font = '600 28px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '400 18px "Space Grotesk", sans-serif';
    ctx.fillText('Press Space or Restart', canvas.width / 2, canvas.height / 2 + 20);
}

function update(timestamp) {
    if (!lastTick) lastTick = timestamp;
    const delta = timestamp - lastTick;

    if (delta > 1000 / tickRate && !gameOver) {
        direction = { ...queuedTurn };
        const newHead = {
            x: snake[0].x + direction.x,
            y: snake[0].y + direction.y
        };

        const hitsWall = newHead.x < 0 || newHead.y < 0 || newHead.x >= cells || newHead.y >= cells;
        const hitsSelf = snake.some(segment => segment.x === newHead.x && segment.y === newHead.y);

        if (hitsWall || hitsSelf) {
            gameOver = true;
        } else {
            snake.unshift(newHead);
            const eatsFood = newHead.x === food.x && newHead.y === food.y;
            if (eatsFood) {
                score += 10;
                updateScore();
                placeFood();
            } else {
                snake.pop();
            }
        }
        lastTick = timestamp;
    }

    drawBoard();
    drawFood();
    drawSnake();
    if (gameOver) {
        drawGameOver();
    }

    requestAnimationFrame(update);
}

resetGame();
requestAnimationFrame(update);
