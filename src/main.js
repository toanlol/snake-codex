import { createInitialState, step } from "./game-logic.js";

const config = {
  width: 20,
  height: 20,
  initialLength: 3,
  initialDirection: "right",
  tickMs: 130
};

const boardEl = document.getElementById("game-board");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");
const controlButtons = [...document.querySelectorAll(".mobile-controls [data-dir]")];

const keyToDirection = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
  W: "up",
  A: "left",
  S: "down",
  D: "right"
};

let state = createInitialState(config);
let requestedDirection = state.direction;
let timerId = null;
let cells = [];

function getStatusLabel(status) {
  if (status === "ready") return "Ready";
  if (status === "running") return "Running";
  if (status === "paused") return "Paused";
  return "Game Over";
}

function buildBoard() {
  boardEl.style.gridTemplateColumns = `repeat(${config.width}, var(--cell-size))`;
  boardEl.style.gridTemplateRows = `repeat(${config.height}, var(--cell-size))`;
  boardEl.innerHTML = "";
  cells = [];

  for (let y = 0; y < config.height; y += 1) {
    for (let x = 0; x < config.width; x += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      boardEl.appendChild(cell);
      cells.push(cell);
    }
  }
}

function indexFor(x, y) {
  return y * config.width + x;
}

function render() {
  cells.forEach((cell) => {
    cell.classList.remove("snake", "food");
  });

  if (state.food) {
    const foodCell = cells[indexFor(state.food.x, state.food.y)];
    if (foodCell) {
      foodCell.classList.add("food");
    }
  }

  state.snake.forEach((segment) => {
    if (segment.x >= 0 && segment.y >= 0 && segment.x < config.width && segment.y < config.height) {
      const snakeCell = cells[indexFor(segment.x, segment.y)];
      if (snakeCell) {
        snakeCell.classList.add("snake");
      }
    }
  });

  scoreEl.textContent = String(state.score);
  statusEl.textContent = getStatusLabel(state.status);

  if (state.status === "running") {
    pauseBtn.textContent = "Pause";
  } else if (state.status === "paused") {
    pauseBtn.textContent = "Resume";
  } else {
    pauseBtn.textContent = "Start";
  }
}

function stopLoop() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function tick() {
  if (state.status !== "running") {
    return;
  }

  state = step(state, requestedDirection);
  requestedDirection = state.direction;

  if (state.status === "game_over") {
    stopLoop();
  }

  render();
}

function startLoopIfNeeded() {
  if (timerId !== null) {
    return;
  }

  timerId = setInterval(tick, config.tickMs);
}

function restartGame() {
  stopLoop();
  state = createInitialState(config);
  requestedDirection = state.direction;
  render();
}

function setRequestedDirection(direction) {
  if (!direction) {
    return;
  }

  requestedDirection = direction;
}

function togglePause() {
  if (state.status === "ready") {
    state = { ...state, status: "running" };
    startLoopIfNeeded();
    render();
    return;
  }

  if (state.status === "running") {
    state = { ...state, status: "paused" };
    stopLoop();
    render();
    return;
  }

  if (state.status === "paused") {
    state = { ...state, status: "running" };
    startLoopIfNeeded();
    render();
    return;
  }

  restartGame();
  state = { ...state, status: "running" };
  startLoopIfNeeded();
  render();
}

document.addEventListener("keydown", (event) => {
  const dir = keyToDirection[event.key];
  if (!dir) {
    return;
  }

  event.preventDefault();
  setRequestedDirection(dir);

  if (state.status === "ready") {
    togglePause();
  }
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const dir = button.dataset.dir;
    setRequestedDirection(dir);

    if (state.status === "ready") {
      togglePause();
    }
  });
});

pauseBtn.addEventListener("click", () => {
  togglePause();
});

restartBtn.addEventListener("click", () => {
  restartGame();
});

buildBoard();
render();

if (window.location.search.includes("selftest=1")) {
  import("./game-logic.selftest.js").then((module) => {
    module.runSelfTests();
  });
}
