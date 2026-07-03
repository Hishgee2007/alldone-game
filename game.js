/* ==========================================
   GAME SETUP
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/* UI ELEMENTS */
const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");

const endScreen = document.getElementById("endScreen");
const endTitle = document.getElementById("endTitle");
const endMessage = document.getElementById("endMessage");
const endButton = document.getElementById("endButton");

const countdownEl = document.getElementById("countdown");

const scoreEl = document.getElementById("score");
const scoreBoard = document.getElementById("scoreBoard");

const mobileControls = document.getElementById("mobileControls");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

/* ==========================================
   GAME STATE
========================================== */

let gameStarted = false;
let gameRunning = false;
let gameEnded = false;

let score = 0;
let targetScore = 20;

/* ==========================================
   PADDLE
========================================== */

let paddle = {
    x: canvas.width / 2 - 60,
    y: canvas.height - 30,
    w: 120,
    h: 12,
    speed: 14, // Speed of movement when holding down buttons
    dx: 0
};

/* ==========================================
   BALL
========================================== */

let ball = {
    x: canvas.width / 2,
    y: canvas.height - 60,
    r: 10,
    dx: 1.8,
    dy: -1.8
};

/* ==========================================
   BLOCKS
========================================== */

let blocks = [];
let rows = 5;
let cols = 6;

/* ==========================================
   INPUTS (MOUSE, KEYBOARD & SCREEN BUTTONS)
========================================== */

let mouseX = canvas.width / 2;
let useButtonInput = false; // Swaps between mouse-tracking and button mode
let isPressingLeft = false;
let isPressingRight = false;

// 1. Mouse Movement Tracking (Only tracks if screen buttons aren't being used)
document.addEventListener("mousemove", (e) => {
    if (!useButtonInput) {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
    }
});

// 2. Keyboard Arrow Keys (Alternative fallback)
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
        useButtonInput = true;
        isPressingLeft = true;
    }
    if (e.key === "ArrowRight") {
        useButtonInput = true;
        isPressingRight = true;
    }
});

document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") isPressingLeft = false;
    if (e.key === "ArrowRight") isPressingRight = false;
});

// 3. Screen Button Controls Setup (Forces buttons to always show and accept taps + clicks)
function setupScreenButtons() {
    // Force container style to be visible on ALL devices permanently
    mobileControls.className = "mobile-controls-container";

    /* --- LEFT BUTTON EVENTS --- */
    // For phones
    leftBtn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        useButtonInput = true;
        isPressingLeft = true;
    });
    leftBtn.addEventListener("touchend", (e) => {
        e.preventDefault();
        isPressingLeft = false;
    });
    // For desktop mice
    leftBtn.addEventListener("mousedown", (e) => {
        useButtonInput = true;
        isPressingLeft = true;
    });
    leftBtn.addEventListener("mouseup", () => isPressingLeft = false);
    leftBtn.addEventListener("mouseleave", () => isPressingLeft = false);


    /* --- RIGHT BUTTON EVENTS --- */
    // For phones
    rightBtn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        useButtonInput = true;
        isPressingRight = true;
    });
    rightBtn.addEventListener("touchend", (e) => {
        e.preventDefault();
        isPressingRight = false;
    });
    // For desktop mice
    rightBtn.addEventListener("mousedown", (e) => {
        useButtonInput = true;
        isPressingRight = true;
    });
    rightBtn.addEventListener("mouseup", () => isPressingRight = false);
    rightBtn.addEventListener("mouseleave", () => isPressingRight = false);
}

setupScreenButtons();

/* ==========================================
   START BUTTON
========================================== */

startButton.addEventListener("click", () => {
    startScreen.classList.add("hidden");
    startGame();
});

/* ==========================================
   END BUTTON
========================================== */

endButton.addEventListener("click", () => {
    if (endButton.innerText.includes("urgeljluuleh")) {
        window.location.href = "page2.html";
    } else {
        resetGame();
    }
});

/* ==========================================
   INIT BLOCKS
========================================== */

function createBlocks() {
    blocks = [];
    let blockWidth = 150;
    let blockHeight = 25;
    let padding = 10;

    let offsetX = (canvas.width - (cols * (blockWidth + padding))) / 2;
    let offsetY = 60;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            blocks.push({
                x: offsetX + c * (blockWidth + padding),
                y: offsetY + r * (blockHeight + padding),
                w: blockWidth,
                h: blockHeight,
                active: true
            });
        }
    }
}

/* ==========================================
   RESET GAME
========================================== */

function resetGame() {
    score = 0;
    scoreEl.innerText = score;

    gameEnded = false;
    gameRunning = false;

    ball.x = canvas.width / 2;
    ball.y = canvas.height - 60;

    ball.dx = 1.8;
    ball.dy = -1.8;

    paddle.x = canvas.width / 2 - 60;
    isPressingLeft = false;
    isPressingRight = false;

    createBlocks();
    endScreen.classList.add("hidden");
    startCountdown();
}

/* ==========================================
   START GAME
========================================== */

function startGame() {
    gameStarted = true;
    scoreBoard.style.display = "block";
    createBlocks();
    startCountdown();
}

/* ==========================================
   COUNTDOWN
========================================== */

function startCountdown() {
    let count = 3;
    countdownEl.classList.remove("hidden");
    countdownEl.innerText = count;

    let interval = setInterval(() => {
        count--;
        if (count > 0) {
            countdownEl.innerText = count;
        } else {
            clearInterval(interval);
            countdownEl.innerText = "GO!";
            setTimeout(() => {
                countdownEl.classList.add("hidden");
                gameRunning = true;
                gameLoop();
            }, 500);
        }
    }, 700);
}

/* ==========================================
   PADDLE UPDATE
========================================== */

function updatePaddle() {
    if (useButtonInput) {
        // Continuous movement while holding visual buttons or keys
        if (isPressingLeft) {
            paddle.x -= paddle.speed;
        }
        if (isPressingRight) {
            paddle.x += paddle.speed;
        }
    } else {
        // Smooth mouse tracking
        paddle.x += (mouseX - paddle.x - paddle.w / 2) * 0.2;
    }

    // Border security: prevent leaving canvas boundaries
    if (paddle.x < 0) paddle.x = 0;
    if (paddle.x + paddle.w > canvas.width) {
        paddle.x = canvas.width - paddle.w;
    }
}

/* ==========================================
   BALL UPDATE
========================================== */

function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    /* WALL COLLISIONS */
    if (ball.x - ball.r < 0) {
        ball.x = ball.r;
        ball.dx *= -1;
    }

    if (ball.x + ball.r > canvas.width) {
        ball.x = canvas.width - ball.r;
        ball.dx *= -1;
    }

    if (ball.y - ball.r < 0) {
        ball.y = ball.r;
        ball.dy *= -1;
    }

    /* BOTTOM LOSE CONDITION */
    if (ball.y - ball.r > canvas.height) {
        endGame(false);
    }

    /* PADDLE COLLISION */
    if (
        ball.x > paddle.x &&
        ball.x < paddle.x + paddle.w &&
        ball.y + ball.r > paddle.y &&
        ball.y - ball.r < paddle.y + paddle.h
    ) {
        ball.dy *= -1;

        let hit = (ball.x - paddle.x) / paddle.w;
        ball.dx = (hit - 0.5) * 8;
    }
}

/* ==========================================
   BLOCK COLLISION
========================================== */

function updateBlocks() {
    for (let b of blocks) {
        if (!b.active) continue;

        if (
            ball.x > b.x &&
            ball.x < b.x + b.w &&
            ball.y > b.y &&
            ball.y < b.y + b.h
        ) {
            b.active = false;
            ball.dy *= -1;

            score++;
            scoreEl.innerText = score;

            checkWin();
            break;
        }
    }
}

/* ==========================================
   WIN CHECK
========================================== */

function checkWin() {
    if (score >= targetScore) {
        endGame(true);
    }
}

/* ==========================================
   END GAME
========================================== */

function endGame(won) {
    gameRunning = false;
    gameEnded = true;
    isPressingLeft = false;
    isPressingRight = false;

    endScreen.classList.remove("hidden");

    if (won) {
        endTitle.innerText = "HOJLOOO";
        endMessage.innerText = "beleg neeh erh awlaa";
        endButton.innerText = "urgeljluuleh";
    } else {
        endTitle.innerText = "suga ymbeee";
        endMessage.innerText = "yhu dhiad bolommj ugii";
        endButton.innerText = "nahiy";
    }
}

/* ==========================================
   DRAW BLOCKS
========================================== */

function drawBlocks() {
    for (let b of blocks) {
        if (!b.active) continue;

        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.shadowColor = "hotpink";
        ctx.shadowBlur = 10;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.shadowBlur = 0;
    }
}

/* ==========================================
   DRAW BALL
========================================== */

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = "#ff4da6";
    ctx.shadowColor = "#ff4da6";
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.closePath();
    ctx.shadowBlur = 0;
}

/* ==========================================
   DRAW PADDLE
========================================== */

function drawPaddle() {
    ctx.fillStyle = "white";
    ctx.shadowColor = "white";
    ctx.shadowBlur = 10;
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.shadowBlur = 0;
}

/* ==========================================
   DRAW BACKGROUND
========================================== */

function drawBackground() {
    let gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#1a002b");
    gradient.addColorStop(1, "#3a0ca3");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/* ==========================================
   MAIN GAME LOOP
========================================== */

function gameLoop() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawBlocks();
    drawBall();
    drawPaddle();

    updatePaddle();
    updateBall();
    updateBlocks();

    requestAnimationFrame(gameLoop);
}

/* ==========================================
   RESET ON LOAD
========================================== */

createBlocks();
scoreEl.innerText = score;