export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = "right";
export const TICK_MS = 140;

const OFFSETS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(size = GRID_SIZE) {
  const midpoint = Math.floor(size / 2);
  const snake = [
    { x: midpoint, y: midpoint },
    { x: midpoint - 1, y: midpoint },
    { x: midpoint - 2, y: midpoint },
  ];

  return {
    size,
    snake,
    direction: INITIAL_DIRECTION,
    queuedDirection: INITIAL_DIRECTION,
    food: createFoodPosition(size, snake),
    score: 0,
    isRunning: false,
    isPaused: false,
    isGameOver: false,
  };
}

export function queueDirection(state, nextDirection) {
  if (!OFFSETS[nextDirection]) {
    return state;
  }

  const currentDirection = state.queuedDirection ?? state.direction;
  if (state.snake.length > 1 && OPPOSITES[currentDirection] === nextDirection) {
    return state;
  }

  return {
    ...state,
    queuedDirection: nextDirection,
    isRunning: true,
  };
}

export function togglePause(state) {
  if (state.isGameOver || !state.isRunning) {
    return state;
  }

  return {
    ...state,
    isPaused: !state.isPaused,
  };
}

export function stepGame(state, random = Math.random) {
  if (state.isGameOver || !state.isRunning || state.isPaused) {
    return state;
  }

  const direction = state.queuedDirection ?? state.direction;
  const offset = OFFSETS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + offset.x, y: head.y + offset.y };
  const willEat = positionsMatch(nextHead, state.food);
  const occupied = willEat ? state.snake : state.snake.slice(0, -1);

  if (isOutsideBoard(nextHead, state.size) || occupied.some((part) => positionsMatch(part, nextHead))) {
    return {
      ...state,
      direction,
      queuedDirection: direction,
      isGameOver: true,
      isRunning: false,
      isPaused: false,
    };
  }

  const snake = [nextHead, ...state.snake];
  const trimmedSnake = willEat ? snake : snake.slice(0, -1);

  return {
    ...state,
    snake: trimmedSnake,
    direction,
    queuedDirection: direction,
    food: willEat ? createFoodPosition(state.size, trimmedSnake, random) : state.food,
    score: willEat ? state.score + 1 : state.score,
  };
}

export function createFoodPosition(size, snake, random = Math.random) {
  const occupied = new Set(snake.map(toKey));
  const available = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return snake[0];
  }

  const index = Math.floor(random() * available.length);
  return available[index];
}

export function positionsMatch(a, b) {
  return a.x === b.x && a.y === b.y;
}

function isOutsideBoard(position, size) {
  return position.x < 0 || position.y < 0 || position.x >= size || position.y >= size;
}

function toKey(position) {
  return `${position.x},${position.y}`;
}
