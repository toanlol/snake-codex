const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left"
};

function cloneSnake(snake) {
  return snake.map((segment) => ({ x: segment.x, y: segment.y }));
}

function pointKey(point) {
  return `${point.x},${point.y}`;
}

function buildInitialSnake(config) {
  const startX = Math.floor(config.width / 2);
  const startY = Math.floor(config.height / 2);
  const segments = [];

  for (let i = 0; i < config.initialLength; i += 1) {
    segments.push({ x: startX - i, y: startY });
  }

  return segments;
}

function normalizeDirection(current, requested) {
  if (!requested || !(requested in DIRECTIONS)) {
    return current;
  }

  if (OPPOSITE[current] === requested) {
    return current;
  }

  return requested;
}

export function placeFood(state, rngFn = Math.random) {
  const occupied = new Set(state.snake.map(pointKey));
  const available = [];

  for (let y = 0; y < state.config.height; y += 1) {
    for (let x = 0; x < state.config.width; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(rngFn() * available.length);
  return available[index];
}

export function isCollision(state) {
  const head = state.snake[0];

  if (head.x < 0 || head.y < 0 || head.x >= state.config.width || head.y >= state.config.height) {
    return true;
  }

  for (let i = 1; i < state.snake.length; i += 1) {
    if (state.snake[i].x === head.x && state.snake[i].y === head.y) {
      return true;
    }
  }

  return false;
}

export function createInitialState(config, rngFn = Math.random) {
  const snake = buildInitialSnake(config);
  const state = {
    config: { ...config },
    snake,
    direction: config.initialDirection,
    pendingDirection: config.initialDirection,
    food: { x: 0, y: 0 },
    score: 0,
    status: "ready"
  };

  state.food = placeFood(state, rngFn);
  return state;
}

export function step(state, nextDirection, rngFn = Math.random) {
  if (state.status === "game_over") {
    return {
      ...state,
      snake: cloneSnake(state.snake)
    };
  }

  const appliedDirection = normalizeDirection(state.direction, nextDirection ?? state.pendingDirection);
  const vector = DIRECTIONS[appliedDirection];
  const head = state.snake[0];
  const newHead = { x: head.x + vector.x, y: head.y + vector.y };
  const nextSnake = [newHead, ...cloneSnake(state.snake)];

  let score = state.score;
  let food = state.food;
  const ateFood = food && newHead.x === food.x && newHead.y === food.y;

  if (!ateFood) {
    nextSnake.pop();
  } else {
    score += 1;
  }

  const nextState = {
    ...state,
    snake: nextSnake,
    direction: appliedDirection,
    pendingDirection: appliedDirection,
    score,
    food,
    status: "running"
  };

  if (isCollision(nextState)) {
    return {
      ...nextState,
      status: "game_over"
    };
  }

  if (ateFood) {
    return {
      ...nextState,
      food: placeFood(nextState, rngFn)
    };
  }

  return nextState;
}
