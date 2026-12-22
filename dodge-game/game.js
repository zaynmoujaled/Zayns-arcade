const arena = document.querySelector("#arena");
const player = document.querySelector("#player");
const scoreText = document.querySelector("#score");
const bestText = document.querySelector("#best");
const message = document.querySelector("#message");
const startButton = document.querySelector("#start-button");
const leftButton = document.querySelector("#left-button");
const rightButton = document.querySelector("#right-button");
const speedSlider = document.querySelector("#speed-slider");
const speedValue = document.querySelector("#speed-value");

let playerX = 50;
let score = 0;
let best = Number(localStorage.getItem("dodgeBest")) || 0;
let playing = false;
let animationId;
let lastTime = 0;
let enemy;
let enemyX = 0;
let enemyY = -45;
let enemySpeed = 150;

bestText.textContent = best;
speedSlider.addEventListener("input", () => {
  speedValue.textContent = speedSlider.value;
});

function movePlayer(amount) {
  playerX = Math.max(5, Math.min(95, playerX + amount));
  player.style.left = `calc(${playerX}% - 19px)`;
}

function newEnemy() {
  enemyX = Math.random() * 90 + 5;
  enemyY = -45;
  enemy.style.left = `calc(${enemyX}% - 19px)`;
}

function touchesPlayer() {
  const playerLeft = player.offsetLeft;
  const playerRight = playerLeft + player.offsetWidth;
  const playerTop = player.offsetTop;
  const playerBottom = playerTop + player.offsetHeight;
  const enemyLeft = enemy.offsetLeft;
  const enemyRight = enemyLeft + enemy.offsetWidth;
  const enemyTop = enemy.offsetTop;
  const enemyBottom = enemyTop + enemy.offsetHeight;
  return playerLeft < enemyRight && playerRight > enemyLeft && playerTop < enemyBottom && playerBottom > enemyTop;
}

function gameLoop(time) {
  if (!playing) return;
  const seconds = (time - lastTime) / 1000;
  lastTime = time;
  enemyY += enemySpeed * seconds;
  enemy.style.top = `${enemyY}px`;
  if (touchesPlayer()) return endGame();
  if (enemyY > arena.clientHeight) {
    score++;
    scoreText.textContent = score;
    enemySpeed += 8;
    newEnemy();
  }
  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  cancelAnimationFrame(animationId);
  score = 0;
  enemySpeed = 50 + Number(speedSlider.value) * 15;
  scoreText.textContent = score;
  playing = true;
  message.textContent = "Dodge!";
  startButton.disabled = true;
  if (!enemy) {
    enemy = document.createElement("div");
    enemy.className = "enemy";
    arena.appendChild(enemy);
  }
  newEnemy();
  lastTime = performance.now();
  animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
  playing = false;
  cancelAnimationFrame(animationId);
  message.textContent = `Game over! You dodged ${score} block${score === 1 ? "" : "s"}.`;
  startButton.textContent = "Play Again";
  startButton.disabled = false;
  if (score > best) {
    best = score;
    bestText.textContent = best;
    localStorage.setItem("dodgeBest", best);
  }
}

document.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") movePlayer(-5);
  if (event.key === "ArrowRight") movePlayer(5);
});
leftButton.addEventListener("click", () => movePlayer(-5));
rightButton.addEventListener("click", () => movePlayer(5));
startButton.addEventListener("click", startGame);
movePlayer(0);
