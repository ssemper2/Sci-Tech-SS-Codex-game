const BOARD_SIZE = 8;
const STORAGE_KEY = "temple-match-progress";
const INSTRUCTIONS_KEY = "temple-match-instructions-seen";
const ICONS = ["🍒", "💎", "🦉", "🔔", "🤍", "🏛️", "📚", "⭐"];

const state = {
  board: [],
  selectedTile: null,
  score: 0,
  level: 1,
  targetScore: 700,
  movesLeft: 20,
  boardIconCount: 5,
  playerName: "Guest",
  bestLevel: 1,
  extraMovesRemaining: 2,
  shuffleRemaining: 2,
  clearRemaining: 2,
  clearMode: false,
  isBusy: false,
  gameOver: false,
  autoAdvanceTimer: null,
};

const boardEl = document.getElementById("board");
const playerNameEl = document.getElementById("playerName");
const levelNumberEl = document.getElementById("levelNumber");
const scoreValueEl = document.getElementById("scoreValue");
const targetScoreEl = document.getElementById("targetScore");
const movesLeftEl = document.getElementById("movesLeft");
const bestLevelEl = document.getElementById("bestLevel");
const messageEl = document.getElementById("message");
const scoreProgressEl = document.getElementById("scoreProgress");
const levelDescriptionEl = document.getElementById("levelDescription");
const playerStatusEl = document.getElementById("playerStatus");
const usernameInputEl = document.getElementById("username");
const extraMovesCountEl = document.getElementById("extraMovesCount");
const shuffleCountEl = document.getElementById("shuffleCount");
const clearCountEl = document.getElementById("clearCount");
const nextLevelButtonEl = document.getElementById("nextLevelButton");
const instructionModalEl = document.getElementById("instructionModal");
const closeInstructionModalEl = document.getElementById("closeInstructionModal");
const confettiLayerEl = document.getElementById("confettiLayer");
const badgeModalEl = document.getElementById("badgeModal");
const startOverButtonEl = document.getElementById("startOverButton");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getPowerUnlocks(level) {
  return {
    shuffleUnlocked: level >= 3,
    clearUnlocked: level >= 6,
  };
}

function getLevelConfig(level) {
  const cappedLevel = Math.min(100, Math.max(1, level));
  const stage = Math.floor((cappedLevel - 1) / 20);
  const boardIconCount = Math.min(8, 5 + Math.floor((cappedLevel - 1) / 15));
  const targetScore = 700 + (cappedLevel - 1) * 180 + stage * 140;
  const movesLeft = Math.max(10, 20 - Math.floor((cappedLevel - 1) / 10) + (cappedLevel % 8 === 0 ? 1 : 0));

  const descriptions = [
    "Easy opener with a gentle target and fewer icon types.",
    "Steady climb with slightly tighter moves and more board variety.",
    "Midgame pressure: bigger targets and more chances for tricky boards.",
    "Advanced levels reward careful planning and smart power-up timing.",
    "Elite Temple Match rounds with high targets and strong cascade potential.",
  ];

  return {
    level: cappedLevel,
    targetScore,
    movesLeft,
    boardIconCount,
    description: descriptions[stage],
  };
}

function getRandomIcon() {
  const availableIcons = ICONS.slice(0, state.boardIconCount);
  return availableIcons[Math.floor(Math.random() * availableIcons.length)];
}

function loadProgress() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return;
  }

  try {
    const saved = JSON.parse(raw);
    state.playerName = saved.playerName || "Guest";
    state.bestLevel = Math.min(100, Math.max(1, saved.bestLevel || 1));
    state.level = Math.min(100, Math.max(1, saved.currentLevel || 1));
  } catch (error) {
    console.warn("Unable to load saved progress.", error);
  }
}

function saveProgress() {
  const data = {
    playerName: state.playerName,
    bestLevel: state.bestLevel,
    currentLevel: state.level,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function setButtonsDisabled(disabled) {
  nextLevelButtonEl.disabled = disabled || state.score < state.targetScore || state.level >= 100;
}

function getPowerButtonState(unlocked, remaining) {
  return !unlocked || remaining <= 0 || state.isBusy || state.movesLeft <= 0 || state.score >= state.targetScore;
}

function updateHud() {
  const unlocks = getPowerUnlocks(state.level);
  playerNameEl.textContent = state.playerName;
  levelNumberEl.textContent = state.level;
  scoreValueEl.textContent = state.score;
  targetScoreEl.textContent = state.targetScore;
  movesLeftEl.textContent = Math.max(0, state.movesLeft);
  bestLevelEl.textContent = state.bestLevel;
  levelDescriptionEl.textContent = getLevelConfig(state.level).description;
  extraMovesCountEl.textContent = `${state.extraMovesRemaining} left`;
  shuffleCountEl.textContent = unlocks.shuffleUnlocked ? `${state.shuffleRemaining} left` : "Locked until level 3";
  clearCountEl.textContent = unlocks.clearUnlocked ? `${state.clearRemaining} left` : "Locked until level 6";
  setButtonsDisabled(state.isBusy);
  document.getElementById("shuffleButton").disabled = getPowerButtonState(unlocks.shuffleUnlocked, state.shuffleRemaining);
  document.getElementById("clearButton").disabled = getPowerButtonState(unlocks.clearUnlocked, state.clearRemaining);

  const progress = Math.min(100, Math.round((state.score / state.targetScore) * 100));
  scoreProgressEl.style.width = `${progress}%`;

  if (state.playerName === "Guest") {
    playerStatusEl.textContent = "Playing as guest. Progress saves after login.";
  } else {
    playerStatusEl.textContent = `Welcome back, ${state.playerName}. Your highest unlocked level is ${state.bestLevel}.`;
  }
}

function setMessage(text) {
  messageEl.classList.remove("success");
  messageEl.textContent = text;
}

function setSuccessMessage(text) {
  messageEl.classList.add("success");
  messageEl.textContent = text;
}

function setMovesLeft(value) {
  state.movesLeft = Math.max(0, value);
}

function consumeMove() {
  if (state.movesLeft <= 0) {
    setMovesLeft(0);
    updateHud();
    setMessage("No moves left. Use Extra Moves or restart the level.");
    return false;
  }

  setMovesLeft(state.movesLeft - 1);
  updateHud();
  return true;
}

function clearAutoAdvanceTimer() {
  if (state.autoAdvanceTimer) {
    window.clearTimeout(state.autoAdvanceTimer);
    state.autoAdvanceTimer = null;
  }
}

function showBadgeModal() {
  badgeModalEl.classList.remove("hidden");
}

function hideBadgeModal() {
  badgeModalEl.classList.add("hidden");
}

function burstConfetti(count = 40) {
  const colors = ["#f4c95d", "#ffffff", "#f6a7b3", "#ffd166", "#ffe8ef"];

  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDuration = `${2.6 + Math.random() * 1.4}s`;
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    piece.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    confettiLayerEl.appendChild(piece);

    window.setTimeout(() => {
      piece.remove();
    }, 4200);
  }
}

function maybeShowInstructionModal() {
  const hasSeenInstructions = localStorage.getItem(INSTRUCTIONS_KEY) === "true";
  instructionModalEl.classList.toggle("hidden", hasSeenInstructions);
}

function acknowledgeInstructions() {
  localStorage.setItem(INSTRUCTIONS_KEY, "true");
  instructionModalEl.classList.add("hidden");
}

function buildBoard() {
  state.board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(""));

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      let icon = getRandomIcon();

      while (
        (col >= 2 && state.board[row][col - 1] === icon && state.board[row][col - 2] === icon) ||
        (row >= 2 && state.board[row - 1][col] === icon && state.board[row - 2][col] === icon)
      ) {
        icon = getRandomIcon();
      }

      state.board[row][col] = icon;
    }
  }
}

function renderBoard() {
  boardEl.innerHTML = "";

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.textContent = state.board[row][col];
      tile.dataset.row = row;
      tile.dataset.col = col;
      tile.setAttribute("aria-label", `Tile ${row + 1}, ${col + 1}: ${state.board[row][col]}`);

      if (state.selectedTile && state.selectedTile.row === row && state.selectedTile.col === col) {
        tile.classList.add("selected");
      }

      if (state.clearMode) {
        tile.classList.add("power-target");
      }

      tile.addEventListener("click", () => handleTileClick(row, col));
      boardEl.appendChild(tile);
    }
  }
}

function isAdjacent(first, second) {
  return Math.abs(first.row - second.row) + Math.abs(first.col - second.col) === 1;
}

function swapTiles(first, second) {
  const temp = state.board[first.row][first.col];
  state.board[first.row][first.col] = state.board[second.row][second.col];
  state.board[second.row][second.col] = temp;
}

function collectMatches() {
  const matches = new Set();

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    let streak = 1;

    for (let col = 1; col <= BOARD_SIZE; col += 1) {
      const current = col < BOARD_SIZE ? state.board[row][col] : null;
      const previous = state.board[row][col - 1];

      if (current && current === previous) {
        streak += 1;
      } else {
        if (previous && streak >= 3) {
          for (let offset = 0; offset < streak; offset += 1) {
            matches.add(`${row},${col - 1 - offset}`);
          }
        }
        streak = 1;
      }
    }
  }

  for (let col = 0; col < BOARD_SIZE; col += 1) {
    let streak = 1;

    for (let row = 1; row <= BOARD_SIZE; row += 1) {
      const current = row < BOARD_SIZE ? state.board[row][col] : null;
      const previous = state.board[row - 1][col];

      if (current && current === previous) {
        streak += 1;
      } else {
        if (previous && streak >= 3) {
          for (let offset = 0; offset < streak; offset += 1) {
            matches.add(`${row - 1 - offset},${col}`);
          }
        }
        streak = 1;
      }
    }
  }

  return Array.from(matches, (key) => {
    const [row, col] = key.split(",").map(Number);
    return { row, col };
  });
}

function scoreMatches(matchCount) {
  if (matchCount <= 0) {
    return;
  }

  const baseScore = matchCount * 120;
  const bonus = matchCount >= 4 ? (matchCount - 3) * 70 : 0;
  state.score += baseScore + bonus;
}

async function clearMatches(matches) {
  const tileElements = [...boardEl.children];

  matches.forEach(({ row, col }) => {
    const index = row * BOARD_SIZE + col;
    tileElements[index]?.classList.add("clearing");
  });

  await sleep(220);

  matches.forEach(({ row, col }) => {
    state.board[row][col] = "";
  });

  scoreMatches(matches.length);
}

function collapseColumns() {
  for (let col = 0; col < BOARD_SIZE; col += 1) {
    const filled = [];

    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      if (state.board[row][col]) {
        filled.push(state.board[row][col]);
      }
    }

    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      const nextIcon = filled[BOARD_SIZE - 1 - row];
      state.board[row][col] = nextIcon || getRandomIcon();
    }
  }
}

async function resolveBoard(initialMessage) {
  let chain = 0;

  while (true) {
    const matches = collectMatches();
    if (!matches.length) {
      break;
    }

    chain += 1;
    setMessage(chain === 1 ? initialMessage : `Cascade x${chain}! More Temple icons matched.`);
    renderBoard();
    await clearMatches(matches);
    collapseColumns();
    updateHud();
    renderBoard();
    await sleep(140);
  }

  updateHud();
  renderBoard();
}

function findAnyPossibleMove() {
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const current = { row, col };
      const candidates = [
        { row, col: col + 1 },
        { row: row + 1, col },
      ];

      for (const candidate of candidates) {
        if (candidate.row >= BOARD_SIZE || candidate.col >= BOARD_SIZE) {
          continue;
        }

        swapTiles(current, candidate);
        const hasMatch = collectMatches().length > 0;
        swapTiles(current, candidate);

        if (hasMatch) {
          return true;
        }
      }
    }
  }

  return false;
}

async function reshuffleBoard() {
  do {
    buildBoard();
  } while (!findAnyPossibleMove());

  renderBoard();
  setMessage("Board shuffled. Fresh opportunities are ready.");
}

async function processTurn(first, second) {
  if (state.isBusy) {
    return;
  }

  if (!consumeMove()) {
    return;
  }

  state.isBusy = true;
  swapTiles(first, second);
  renderBoard();
  await sleep(150);

  const matches = collectMatches();
  if (!matches.length) {
    swapTiles(first, second);
    renderBoard();
    setMessage("That swap did not make a match, so it was reversed.");
    state.selectedTile = null;
    state.isBusy = false;
    return;
  }

  state.selectedTile = null;
  updateHud();
  await resolveBoard("Nice match! Temple spirit is on a roll.");

  if (!findAnyPossibleMove()) {
    await reshuffleBoard();
  }

  checkLevelStatus();
  state.isBusy = false;
}

function checkLevelStatus() {
  if (state.score >= state.targetScore) {
    clearAutoAdvanceTimer();
    burstConfetti(36);
    if (state.level < 100) {
      state.bestLevel = Math.max(state.bestLevel, state.level + 1);
      saveProgress();
      setSuccessMessage(`Level ${state.level} complete! Advancing soon, or click Next Level now.`);
      state.autoAdvanceTimer = window.setTimeout(() => {
        if (state.score >= state.targetScore && state.level < 100 && !state.isBusy) {
          moveToNextLevel();
        }
      }, 1800);
    } else {
      setSuccessMessage("You completed all 100 levels of Temple Match!");
      showBadgeModal();
    }
    updateHud();
    return;
  }

  if (state.movesLeft <= 0) {
    state.gameOver = true;
    setMessage("Out of moves. Use Extra Moves or restart the level.");
  }
}

function handleTileClick(row, col) {
  if (state.isBusy) {
    return;
  }

  if (state.clearMode) {
    useClearTile(row, col);
    return;
  }

  if (state.gameOver || (state.movesLeft <= 0 && state.score < state.targetScore)) {
    setMessage("No moves left. Use Extra Moves or restart the level.");
    return;
  }

  const clickedTile = { row, col };

  if (!state.selectedTile) {
    state.selectedTile = clickedTile;
    renderBoard();
    setMessage("Tile selected. Now choose an adjacent tile to swap.");
    return;
  }

  if (state.selectedTile.row === row && state.selectedTile.col === col) {
    state.selectedTile = null;
    renderBoard();
    setMessage("Selection cleared.");
    return;
  }

  if (!isAdjacent(state.selectedTile, clickedTile)) {
    state.selectedTile = clickedTile;
    renderBoard();
    setMessage("Tiles must be adjacent. Choose a neighboring tile.");
    return;
  }

  processTurn(state.selectedTile, clickedTile);
}

function applyLevel(level) {
  const config = getLevelConfig(level);
  state.level = config.level;
  state.targetScore = config.targetScore;
  state.movesLeft = config.movesLeft;
  state.boardIconCount = config.boardIconCount;
  state.score = 0;
  state.selectedTile = null;
  state.extraMovesRemaining = 2;
  state.shuffleRemaining = 1 + Math.floor(level / 12);
  state.clearRemaining = Math.floor(level / 8);
  state.clearMode = false;
  state.gameOver = false;
  state.isBusy = false;
  clearAutoAdvanceTimer();
  hideBadgeModal();

  do {
    buildBoard();
  } while (!findAnyPossibleMove());

  updateHud();
  renderBoard();
  setMessage(`Level ${state.level} started. Match Temple icons to reach ${state.targetScore} points.`);
  saveProgress();
}

function moveToNextLevel() {
  clearAutoAdvanceTimer();

  if (state.score < state.targetScore) {
    setMessage("Reach the target score before moving to the next level.");
    return;
  }

  if (state.level >= 100) {
    setMessage("You are already on the final level.");
    return;
  }

  applyLevel(state.level + 1);
}

function useExtraMoves() {
  if (state.extraMovesRemaining <= 0) {
    setMessage("No extra moves left this level.");
    return;
  }

  if (state.score >= state.targetScore) {
    setMessage("Level already completed. Start the next level instead.");
    return;
  }

  state.extraMovesRemaining -= 1;
  state.gameOver = false;
  setMovesLeft(state.movesLeft + 3);
  updateHud();
  setMessage("Extra moves added. You gained 3 more chances.");
}

async function useShuffle() {
  const unlocks = getPowerUnlocks(state.level);
  if (!unlocks.shuffleUnlocked) {
    setMessage("Shuffle unlocks at level 3.");
    return;
  }

  if (state.shuffleRemaining <= 0) {
    setMessage("No shuffle power-ups left this level.");
    return;
  }

  if (state.isBusy || state.score >= state.targetScore) {
    return;
  }

  if (!consumeMove()) {
    return;
  }

  state.shuffleRemaining -= 1;
  updateHud();
  state.isBusy = true;
  await reshuffleBoard();
  state.isBusy = false;
}

function toggleClearMode() {
  const unlocks = getPowerUnlocks(state.level);
  if (!unlocks.clearUnlocked) {
    setMessage("Clear 3x3 unlocks at level 6.");
    return;
  }

  if (state.clearRemaining <= 0) {
    setMessage("No clear-tile power-ups left this level.");
    return;
  }

  if (state.movesLeft <= 0) {
    setMessage("No moves left. Use Extra Moves or restart the level.");
    return;
  }

  state.clearMode = !state.clearMode;
  renderBoard();
  setMessage(state.clearMode ? "Clear 3x3 mode active. Select a center tile." : "Clear mode cancelled.");
}

async function useClearTile(row, col) {
  if (!consumeMove()) {
    state.clearMode = false;
    renderBoard();
    return;
  }

  state.clearMode = false;
  state.clearRemaining -= 1;
  state.isBusy = true;
  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
      const nextRow = row + rowOffset;
      const nextCol = col + colOffset;

      if (nextRow >= 0 && nextRow < BOARD_SIZE && nextCol >= 0 && nextCol < BOARD_SIZE) {
        state.board[nextRow][nextCol] = "";
      }
    }
  }

  collapseColumns();
  renderBoard();
  await resolveBoard("Power-up used. A 3x3 section was cleared.");
  updateHud();

  if (!findAnyPossibleMove()) {
    await reshuffleBoard();
  }

  checkLevelStatus();
  state.isBusy = false;
}

function handleLogin() {
  const proposedName = usernameInputEl.value.trim();
  if (!proposedName) {
    setMessage("Enter a player name to save progress.");
    return;
  }

  state.playerName = proposedName;
  saveProgress();
  updateHud();
  setMessage(`Progress is now linked to ${state.playerName}.`);
}

function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  state.playerName = "Guest";
  state.bestLevel = 1;
  usernameInputEl.value = "";
  applyLevel(1);
  updateHud();
  setMessage("Saved progress reset. Starting over from level 1.");
}

function restartFromBeginning() {
  resetProgress();
  hideBadgeModal();
}

document.getElementById("loginButton").addEventListener("click", handleLogin);
document.getElementById("newGameButton").addEventListener("click", () => {
  if (state.score >= state.targetScore && state.level < 100) {
    moveToNextLevel();
  } else {
    applyLevel(state.level);
  }
});
document.getElementById("resetProgressButton").addEventListener("click", resetProgress);
document.getElementById("extraMovesButton").addEventListener("click", useExtraMoves);
document.getElementById("shuffleButton").addEventListener("click", useShuffle);
document.getElementById("clearButton").addEventListener("click", toggleClearMode);
nextLevelButtonEl.addEventListener("click", moveToNextLevel);
closeInstructionModalEl.addEventListener("click", acknowledgeInstructions);
startOverButtonEl.addEventListener("click", restartFromBeginning);

loadProgress();
usernameInputEl.value = state.playerName === "Guest" ? "" : state.playerName;
applyLevel(state.level);
maybeShowInstructionModal();
