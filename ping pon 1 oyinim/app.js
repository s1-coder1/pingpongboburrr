const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const hitSound = document.getElementById("hit");
const goalSound = document.getElementById("goal");

const scoreDiv = document.getElementById("score");
const winnerDiv = document.getElementById("winner");
const statsDiv = document.getElementById("stats");

let cw = canvas.width, ch = canvas.height;
const paddleW = 10, paddleH = 80;

let playerY = ch/2 - paddleH/2;
let aiY = ch/2 - paddleH/2;

let ballX = cw/2, ballY = ch/2;
let ballDX = 4, ballDY = 4;
let speedBoost = 1.05;

let playerScore = 0, aiScore = 0;
let gameRunning = false, paused = false;

// 📊 Stats
let stats = JSON.parse(localStorage.getItem("pingpongStats")) || {
  wins: 0, loses: 0, best: 0
};

function saveStats(){
  localStorage.setItem("pingpongStats", JSON.stringify(stats));
}
function updateStats(){
  statsDiv.innerHTML =
    `🏆 Wins: ${stats.wins} | 💀 Loses: ${stats.loses} | 🔥 Best: ${stats.best}`;
}
updateStats();

// 🎮 Controls
let keys = {};
document.addEventListener("keydown", e => {
  keys[e.key] = true;
  if(e.key === " ") pauseGame();
});
document.addEventListener("keyup", e => keys[e.key] = false);

// 📱 Touch
let mobileDir = 0;
function mobileMove(d){
  mobileDir = d;
  setTimeout(()=>mobileDir=0,100);
}
canvas.addEventListener("touchmove", e=>{
  e.preventDefault();
  let rect = canvas.getBoundingClientRect();
  playerY = e.touches[0].clientY - rect.top - paddleH/2;
},{passive:false});

// 🎨 Skin
function getSkin(){
  let s = document.getElementById("skin").value;
  if(s==="retro") return {p:"#0f0", b:"#0f0"};
  if(s==="classic") return {p:"#fff", b:"#fff"};
  return {p:"#00f2ff", b:"#ff00ff"};
}

function resetBall(dir){
  ballX = cw/2;
  ballY = ch/2;
  ballDX = dir * 4;
  ballDY = Math.random()>0.5 ? 4 : -4;
}

function update(){
  if(!gameRunning || paused) return;

  if(keys["w"] && playerY>0) playerY-=6;
  if(keys["s"] && playerY<ch-paddleH) playerY+=6;
  if(mobileDir===-1) playerY-=10;
  if(mobileDir===1) playerY+=10;

  let aiSpeed = +document.getElementById("difficulty").value;
  if(Math.random()>0.02){
    if(ballY > aiY+paddleH/2) aiY+=aiSpeed;
    if(ballY < aiY+paddleH/2) aiY-=aiSpeed;
  }

  ballX+=ballDX; ballY+=ballDY;
  if(ballY<=0||ballY>=ch) ballDY*=-1;

  if(ballX<paddleW && ballY>playerY && ballY<playerY+paddleH){
    ballDX*=-speedBoost; hitSound.play();
  }

  if(ballX>cw-paddleW && ballY>aiY && ballY<aiY+paddleH){
    ballDX*=-speedBoost; hitSound.play();
  }

  if(ballX<0){ aiScore++; goalSound.play(); resetBall(1); }
  if(ballX>cw){ playerScore++; goalSound.play(); resetBall(-1); }

  scoreDiv.textContent = `${playerScore} : ${aiScore}`;

  if(playerScore===10 || aiScore===10){
    gameRunning=false;
    winnerDiv.style.display="block";
    if(playerScore===10){
      winnerDiv.textContent="🏆 YOU WIN!";
      stats.wins++; stats.best=Math.max(stats.best,playerScore);
    } else {
      winnerDiv.textContent="💀 AI WINS!";
      stats.loses++;
    }
    saveStats(); updateStats();
  }
}

function draw(){
  ctx.clearRect(0,0,cw,ch);
  let skin = getSkin();
  ctx.fillStyle=skin.p;
  ctx.fillRect(0,playerY,paddleW,paddleH);
  ctx.fillRect(cw-paddleW,aiY,paddleW,paddleH);
  ctx.beginPath();
  ctx.arc(ballX,ballY,8,0,Math.PI*2);
  ctx.fillStyle=skin.b;
  ctx.fill();
}

function loop(){
  update(); draw();
  requestAnimationFrame(loop);
}
loop();

// UI
function startGame(){
  document.getElementById("startScreen").style.display="none";
  gameRunning=true; paused=false;
}
function pauseGame(){ paused=!paused; }
function restartGame(){
  playerScore=aiScore=0;
  winnerDiv.style.display="none";
  resetBall(Math.random()>0.5?1:-1);
  gameRunning=true;
}
function fullscreen(){
  if(canvas.requestFullscreen) canvas.requestFullscreen();
}
