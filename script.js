// Log a message to the console to ensure the script is linked correctly
console.log("JavaScript file is linked correctly.");

// Get HTML elements
const gameArea = document.getElementById("gameArea");
const bucket = document.getElementById("bucket");
const scoreDisplay = document.getElementById("score");
const streakDisplay = document.getElementById("streak");
const timerDisplay = document.getElementById("timer");
const countdownDisplay = document.getElementById("countdown");
const countdownText = document.getElementById("countdownText");
const startInstructions = document.getElementById("startInstructions");
const messageBox = document.getElementById("messageBox");

const startButton = document.getElementById("startButton");
const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");
const difficultySelect = document.getElementById("difficultySelect");

// Game variables
let score = 0;
let blueStreak = 0;
let timeLeft = 30;
let gameRunning = false;
let gameStarted = false;

let bucketPosition = 50;
let bucketSpeed = 0.85;

let selectedDifficulty = "normal";
let dropSpawnSpeed = 700;
let dropFallSpeed = 4;
let pollutedDropChance = 0.25;

let movingLeft = false;
let movingRight = false;

let dropSpawnInterval;
let gameTimerInterval;
let animationFrameId;
let countdownInterval;

// Start / Restart button
startButton.addEventListener("click", function() {
  if (gameStarted) {
    restartGame();
  } else {
    startCountdown();
  }
});

// Difficulty selection
difficultySelect.addEventListener("change", function() {
  if (!gameRunning && !gameStarted) {
    setDifficulty();
  }
});

// Keyboard controls for desktop
document.addEventListener("keydown", function(event) {
  if (!gameRunning) {
    return;
  }

  if (event.key === "ArrowLeft") {
    movingLeft = true;
  }

  if (event.key === "ArrowRight") {
    movingRight = true;
  }
});

document.addEventListener("keyup", function(event) {
  if (event.key === "ArrowLeft") {
    movingLeft = false;
  }

  if (event.key === "ArrowRight") {
    movingRight = false;
  }
});

// Mobile button controls
leftButton.addEventListener("mousedown", function() {
  if (gameRunning) {
    movingLeft = true;
  }
});

rightButton.addEventListener("mousedown", function() {
  if (gameRunning) {
    movingRight = true;
  }
});

leftButton.addEventListener("mouseup", stopMoving);
rightButton.addEventListener("mouseup", stopMoving);

leftButton.addEventListener("mouseleave", stopMoving);
rightButton.addEventListener("mouseleave", stopMoving);

leftButton.addEventListener("touchstart", function(event) {
  event.preventDefault();

  if (gameRunning) {
    movingLeft = true;
  }
});

rightButton.addEventListener("touchstart", function(event) {
  event.preventDefault();

  if (gameRunning) {
    movingRight = true;
  }
});

leftButton.addEventListener("touchend", stopMoving);
rightButton.addEventListener("touchend", stopMoving);

// Sets the game difficulty before the game starts
function setDifficulty() {
  selectedDifficulty = difficultySelect.value;

  if (selectedDifficulty === "easy") {
    dropSpawnSpeed = 1000;
    dropFallSpeed = 3;
    pollutedDropChance = 0.15;
    messageBox.textContent = "Easy mode selected. Drops fall slower and fewer polluted drops appear.";
  } else if (selectedDifficulty === "normal") {
    dropSpawnSpeed = 700;
    dropFallSpeed = 4;
    pollutedDropChance = 0.25;
    messageBox.textContent = "Normal mode selected.";
  } else if (selectedDifficulty === "hard") {
    dropSpawnSpeed = 450;
    dropFallSpeed = 6;
    pollutedDropChance = 0.40;
    messageBox.textContent = "Hard mode selected. Drops fall faster and more polluted drops appear.";
  }
}

// Starts countdown before the game begins
function startCountdown() {
  resetGame();
  setDifficulty();

  difficultySelect.disabled = true;
  gameStarted = true;
  startButton.textContent = "Restart Game";

  countdownDisplay.style.display = "flex";
  startInstructions.style.display = "block";

  let countdownNumber = 3;
  countdownText.textContent = countdownNumber;

  countdownInterval = setInterval(function() {
    countdownNumber--;

    if (countdownNumber > 0) {
      countdownText.textContent = countdownNumber;
    } else {
      clearInterval(countdownInterval);
      countdownText.textContent = "Go!";

      setTimeout(function() {
        countdownDisplay.style.display = "none";
        startGame();
      }, 700);
    }
  }, 1000);
}

// Starts the main game
function startGame() {
  gameRunning = true;
  messageBox.textContent = "Catch blue droplets! Avoid green droplets!";

  animationFrameId = requestAnimationFrame(updateGame);

  dropSpawnInterval = setInterval(createDrop, dropSpawnSpeed);

  gameTimerInterval = setInterval(function() {
    timeLeft--;
    timerDisplay.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

// Updates smooth player movement
function updateGame() {
  if (!gameRunning) {
    return;
  }

  if (movingLeft) {
    bucketPosition -= bucketSpeed;
  }

  if (movingRight) {
    bucketPosition += bucketSpeed;
  }

  if (bucketPosition < 5) {
    bucketPosition = 5;
  }

  if (bucketPosition > 95) {
    bucketPosition = 95;
  }

  bucket.style.left = bucketPosition + "%";

  animationFrameId = requestAnimationFrame(updateGame);
}

// Creates falling water drops
function createDrop() {
  const drop = document.createElement("div");

  const isCleanDrop = Math.random() > pollutedDropChance;

  if (isCleanDrop) {
    drop.classList.add("drop", "clean");
  } else {
    drop.classList.add("drop", "polluted");
  }

  const randomLeftPosition = Math.random() * 95;
  drop.style.left = randomLeftPosition + "%";
  drop.style.top = "-60px";

  gameArea.appendChild(drop);

  moveDrop(drop, isCleanDrop);
}

// Moves each drop down the screen
function moveDrop(drop, isCleanDrop) {
  let dropTopPosition = -60;

  const fallInterval = setInterval(function() {
    if (!gameRunning) {
      clearInterval(fallInterval);
      drop.remove();
      return;
    }

    dropTopPosition += dropFallSpeed;
    drop.style.top = dropTopPosition + "px";

    if (checkCollision(drop, bucket)) {
      clearInterval(fallInterval);

      playCollectSound();

      if (isCleanDrop) {
        score++;
        blueStreak++;

        if (blueStreak % 5 === 0) {
          messageBox.textContent =
            "Streak Bonus! " + blueStreak + " clean drops collected in a row!";
          createStreakReward();
          playStreakSound();
        } else {
          messageBox.textContent = "+1 gallon of clean water! Blue streak: " + blueStreak;
        }
      } else {
        score--;
        blueStreak = 0;
        messageBox.textContent = "-1 gallon! Polluted water collected! Streak reset.";
      }

      scoreDisplay.textContent = score;
      streakDisplay.textContent = blueStreak;
      drop.remove();
    }

    if (dropTopPosition > gameArea.offsetHeight) {
      clearInterval(fallInterval);
      drop.remove();
    }
  }, 20);
}

// Checks if a drop touches the bucket
function checkCollision(drop, bucket) {
  const dropBox = drop.getBoundingClientRect();
  const bucketBox = bucket.getBoundingClientRect();

  return (
    dropBox.left < bucketBox.right &&
    dropBox.right > bucketBox.left &&
    dropBox.top < bucketBox.bottom &&
    dropBox.bottom > bucketBox.top
  );
}

// Stops movement
function stopMoving() {
  movingLeft = false;
  movingRight = false;
}

// Restarts the game
function restartGame() {
  clearInterval(countdownInterval);
  clearInterval(dropSpawnInterval);
  clearInterval(gameTimerInterval);
  cancelAnimationFrame(animationFrameId);

  startCountdown();
}

// Ends the game
function endGame() {
  gameRunning = false;

  clearInterval(dropSpawnInterval);
  clearInterval(gameTimerInterval);
  cancelAnimationFrame(animationFrameId);

  movingLeft = false;
  movingRight = false;

  const allDrops = document.querySelectorAll(".drop");
  allDrops.forEach(function(drop) {
    drop.remove();
  });

  countdownDisplay.style.display = "flex";
  countdownText.textContent = "Game Over";
  startInstructions.style.display = "none";

  celebrateWin();

  messageBox.textContent =
    "You managed to collect " +
    score +
    " gallons of water with a final blue streak of " +
    blueStreak +
    ".";

  difficultySelect.disabled = false;
  startButton.textContent = "Play Again";
}

// Resets the game
function resetGame() {
  score = 0;
  blueStreak = 0;
  timeLeft = 30;
  bucketPosition = 50;
  gameRunning = false;

  movingLeft = false;
  movingRight = false;

  scoreDisplay.textContent = score;
  streakDisplay.textContent = blueStreak;
  timerDisplay.textContent = timeLeft;
  bucket.style.left = bucketPosition + "%";

  clearInterval(dropSpawnInterval);
  clearInterval(gameTimerInterval);
  cancelAnimationFrame(animationFrameId);

  const allDrops = document.querySelectorAll(".drop");
  allDrops.forEach(function(drop) {
    drop.remove();
  });

  const allConfetti = document.querySelectorAll(".confetti");
  allConfetti.forEach(function(confetti) {
    confetti.remove();
  });

  const allRewards = document.querySelectorAll(".streak-reward");
  allRewards.forEach(function(reward) {
    reward.remove();
  });

  countdownText.textContent = "Press Start";
  startInstructions.style.display = "block";
  difficultySelect.disabled = false;

  messageBox.textContent = "Get ready to collect clean water!";
}

// Creates a small confetti celebration when the game ends
function celebrateWin() {
  const colors = ["#FFC907", "#2E9DF7", "#4FCB53", "#FF902A", "#F5402C", "#8BD1CB"];

  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement("div");

    confetti.classList.add("confetti");
    confetti.style.left = Math.random() * 100 + "%";
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = Math.random() * 0.5 + "s";

    gameArea.appendChild(confetti);

    setTimeout(function() {
      confetti.remove();
    }, 3000);
  }
}

// Creates a quick reward animation for every 5 blue drops collected in a row
function createStreakReward() {
  const reward = document.createElement("div");

  reward.classList.add("streak-reward");
  reward.textContent = "Clean Water Streak!";

  gameArea.appendChild(reward);

  setTimeout(function() {
    reward.remove();
  }, 1500);
}

// Plays a quick sound when any drop is collected
function playCollectSound() {
  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(600, audioContext.currentTime);

  gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.15);
}

// Plays a bigger reward sound when a streak bonus is reached
function playStreakSound() {
  const audioContext = new AudioContext();

  const firstNote = audioContext.createOscillator();
  const secondNote = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  firstNote.type = "triangle";
  secondNote.type = "triangle";

  firstNote.frequency.setValueAtTime(700, audioContext.currentTime);
  secondNote.frequency.setValueAtTime(950, audioContext.currentTime + 0.12);

  gainNode.gain.setValueAtTime(0.18, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);

  firstNote.connect(gainNode);
  secondNote.connect(gainNode);
  gainNode.connect(audioContext.destination);

  firstNote.start(audioContext.currentTime);
  firstNote.stop(audioContext.currentTime + 0.15);

  secondNote.start(audioContext.currentTime + 0.12);
  secondNote.stop(audioContext.currentTime + 0.35);
}