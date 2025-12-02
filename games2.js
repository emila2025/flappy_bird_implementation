// wczytanie assetów i przygotowanie zmiennych

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let gameState = "menu"; // menu, play, gameover
let score = 0;
let highScores = JSON.parse(localStorage.getItem("scores") || "[]");

// --------------------------------------
//   POPRAWIONE ŚCIEŻKI DO ASSETÓW
// --------------------------------------

const bg = new Image(); 
bg.src = "assets/Flappy Bird/background-day.png";

const ground = new Image(); 
ground.src = "assets/Flappy Bird/base.png";

const birdSprites = [
    "assets/Flappy Bird/yellowbird-downflap.png",
    "assets/Flappy Bird/yellowbird-midflap.png",
    "assets/Flappy Bird/yellowbird-upflap.png"
].map(src => {
    const img = new Image();
    img.src = src;
    return img;
});

const pipeImg = new Image(); 
pipeImg.src = "assets/Flappy Bird/pipe-green.png";

// DŹWIĘKI
const sndWing = new Audio("assets/Flappy Bird/Sound Effects/wing.wav");
const sndHit  = new Audio("assets/Flappy Bird/Sound Effects/hit.wav");
const sndDie  = new Audio("assets/Flappy Bird/Sound Effects/die.wav");
const music   = new Audio("assets/Flappy Bird/Sound Effects/swoosh.wav");

music.loop = true;


// implementacja ptaka

let bird = {
    x: 80,
    y: 250,
    vy: 0,
    rotation: 0,
    frame: 0,
    frameTime: 0
};

const gravity = 0.35;
const jump = -6;

function updateBird() {
    bird.vy += gravity;
    bird.y += bird.vy;

    bird.rotation = Math.min(Math.max(bird.vy * 4, -25), 75);

    bird.frameTime++;
    if (bird.frameTime >= 5) {
        bird.frame = (bird.frame + 1) % 3;
        bird.frameTime = 0;
    }
}

function drawBird() {
    const img = birdSprites[bird.frame];
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation * Math.PI / 180);
    ctx.drawImage(img, -img.width/2, -img.height/2);
    ctx.restore();
}


// sterowanie

document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        if (gameState === "menu") startGame();
        else if (gameState === "play") birdJump();
        else if (gameState === "gameover") resetGame();
    }
});

function birdJump() {
    bird.vy = jump;
    sndWing.play();
}


// generowanie rur

let pipes = [];
const pipeGap = 140;
const pipeDistance = 200;
let pipeSpeed = 2;

function spawnPipe() {
    const topHeight = Math.random() * 250 + 50;
    pipes.push({
        x: canvas.width,
        top: topHeight,
        bottom: topHeight + pipeGap,
        passed: false
    });
}

function drawPipes() {
    pipes.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.top - pipeImg.height);
        ctx.drawImage(pipeImg, 0, 0);
        ctx.restore();

        ctx.drawImage(pipeImg, p.x, p.bottom);
    });
}

function updatePipes() {
    pipes.forEach(p => p.x -= pipeSpeed);
    pipes = pipes.filter(p => p.x > -pipeImg.width);

    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - pipeDistance) {
        spawnPipe();
    }
}


// kolizje

function checkCollision() {
    for (const p of pipes) {
        if (bird.x > p.x && bird.x < p.x + pipeImg.width) {
            if (bird.y < p.top || bird.y > p.bottom) {
                sndHit.play();
                return true;
            }
        }
        if (!p.passed && p.x + pipeImg.width < bird.x) {
            score++;
            p.passed = true;
        }
    }
    return bird.y > canvas.height - 80;
}


// game over

function saveScore() {
    highScores.push(score);
    highScores.sort((a, b) => b - a);
    highScores = highScores.slice(0, 5);
    localStorage.setItem("scores", JSON.stringify(highScores));
}

function showGameOver() {
    ctx.fillStyle = "yellow";
    ctx.font = "40px Arial";
    ctx.fillText("GAME OVER", 80, 250);

    ctx.font = "24px Arial";
    ctx.fillText("Wynik: " + score, 120, 300);
    ctx.fillText("Rekord: " + highScores[0], 120, 340);
}


// main loop

function loop() {
    ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

    if (gameState === "menu") {
        drawMenu();
    }

    if (gameState === "play") {
        updateBird();
        updatePipes();
        drawPipes();
        drawBird();

        if (checkCollision()) {
            gameState = "gameover";
            sndDie.play();
            saveScore();
        }
    }

    if (gameState === "gameover") {
        drawPipes();
        drawBird();
        showGameOver();
    }

    drawScore();
    requestAnimationFrame(loop);
}
loop();


// menu

function drawMenu() {
    ctx.fillStyle = "white";
    ctx.font = "40px Arial";
    ctx.fillText("FLAPPY BIRD", 70, 250);
    ctx.font = "20px Arial";
    ctx.fillText("Naciśnij SPACJĘ aby rozpocząć", 40, 300);
}

function startGame() {
    gameState = "play";
    score = 0;

    bird.x = 80;
    bird.y = 250;
    bird.vy = 0;
    pipes = [];

    spawnPipe();
}

function resetGame() {
    gameState = "menu";
}

function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "40px Arial";
    ctx.fillText(score, 20, 50);
}

