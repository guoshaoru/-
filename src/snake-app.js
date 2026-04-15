import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  queueDirection,
  stepGame,
  togglePause,
  positionsMatch,
} from "./snake-logic.js";

const board = document.querySelector("#board");
const score = document.querySelector("#score");
const status = document.querySelector("#status");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState();
let cells = [];

buildBoard();
render();

document.addEventListener("keydown", handleKeydown);
restartButton.addEventListener("click", restartGame);
pauseButton.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setDirection(button.dataset.direction);
  });
});

setInterval(() => {
  const nextState = stepGame(state);
  if (nextState !== state) {
    state = nextState;
    render();
  }
}, TICK_MS);

function buildBoard() {
  board.innerHTML = "";
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    fragment.appendChild(cell);
    cells.push(cell);
  }

  board.appendChild(fragment);
}

function render() {
  const snakeMap = new Map(state.snake.map((part, index) => [`${part.x},${part.y}`, index]));

  cells.forEach((cell, index) => {
    const x = index % GRID_SIZE;
    const y = Math.floor(index / GRID_SIZE);
    const partIndex = snakeMap.get(`${x},${y}`);

    cell.className = "cell";

    if (partIndex !== undefined) {
      cell.classList.add("snake");
      if (partIndex === 0) {
        cell.classList.add("head");
      }
    } else if (positionsMatch({ x, y }, state.food)) {
      cell.classList.add("food");
    }
  });

  score.textContent = String(state.score);
  pauseButton.textContent = state.isPaused ? "Resume" : "Pause";
  pauseButton.disabled = !state.isRunning || state.isGameOver;
  status.textContent = getStatusText();
}

function getStatusText() {
  if (state.isGameOver) {
    return "Game over. Press Restart to play again.";
  }

  if (state.isPaused) {
    return "Paused. Press Space, P, or Resume to continue.";
  }

  if (!state.isRunning) {
    return "Use arrow keys or WASD to start.";
  }

  return "Collect food and avoid walls or yourself.";
}

function handleKeydown(event) {
  const key = event.key.toLowerCase();
  const directionByKey = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right",
  };

  if (key === " " || key === "p") {
    event.preventDefault();
    state = togglePause(state);
    render();
    return;
  }

  if (key === "enter" && state.isGameOver) {
    restartGame();
    return;
  }

  const nextDirection = directionByKey[key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  setDirection(nextDirection);
}

function setDirection(direction) {
  state = queueDirection(state, direction);
  if (state.isPaused) {
    state = togglePause(state);
  }
  render();
}

function restartGame() {
  state = createInitialState();
  render();
}
