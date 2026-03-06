import { createInitialState, isCollision, placeFood, step } from "./game-logic.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function withFixedRng(value) {
  return () => value;
}

function runCase(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    return true;
  } catch (error) {
    console.error(`[FAIL] ${name}:`, error.message);
    return false;
  }
}

function testMovement() {
  const config = { width: 8, height: 8, initialLength: 3, initialDirection: "right", tickMs: 100 };
  const state = createInitialState(config, withFixedRng(0));
  const next = step({ ...state, status: "running" }, "right", withFixedRng(0));

  assert(next.snake[0].x === state.snake[0].x + 1, "head should move one cell right");
  assert(next.snake.length === state.snake.length, "snake length should remain unchanged without food");
}

function testGrowthAndScore() {
  const config = { width: 8, height: 8, initialLength: 3, initialDirection: "right", tickMs: 100 };
  const state = createInitialState(config, withFixedRng(0));
  const head = state.snake[0];
  const foodAhead = { x: head.x + 1, y: head.y };

  const next = step({ ...state, status: "running", food: foodAhead }, "right", withFixedRng(0.2));

  assert(next.score === 1, "score should increment after eating food");
  assert(next.snake.length === state.snake.length + 1, "snake should grow by one when eating");
}

function testWallCollision() {
  const config = { width: 5, height: 5, initialLength: 3, initialDirection: "right", tickMs: 100 };
  const state = {
    config,
    snake: [
      { x: 4, y: 2 },
      { x: 3, y: 2 },
      { x: 2, y: 2 }
    ],
    direction: "right",
    pendingDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running"
  };

  const next = step(state, "right", withFixedRng(0));
  assert(next.status === "game_over", "hitting boundary should end the game");
}

function testSelfCollision() {
  const config = { width: 7, height: 7, initialLength: 3, initialDirection: "up", tickMs: 100 };
  const state = {
    config,
    snake: [
      { x: 3, y: 3 },
      { x: 3, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 2 }
    ],
    direction: "up",
    pendingDirection: "up",
    food: { x: 6, y: 6 },
    score: 0,
    status: "running"
  };

  const next = step(state, "left", withFixedRng(0));
  assert(next.status === "game_over", "moving into the body should end the game");
  assert(isCollision(next), "collision detector should report self-collision");
}

function testFoodPlacementNotOnSnake() {
  const config = { width: 4, height: 4, initialLength: 3, initialDirection: "right", tickMs: 100 };
  const state = {
    config,
    snake: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 }
    ],
    direction: "right",
    pendingDirection: "right",
    food: { x: 3, y: 3 },
    score: 0,
    status: "running"
  };

  const food = placeFood(state, withFixedRng(0));
  const overlaps = state.snake.some((segment) => segment.x === food.x && segment.y === food.y);
  assert(!overlaps, "food should never spawn on snake segments");
}

function testOppositeDirectionIgnored() {
  const config = { width: 8, height: 8, initialLength: 3, initialDirection: "right", tickMs: 100 };
  const state = createInitialState(config, withFixedRng(0));
  const running = { ...state, status: "running" };
  const next = step(running, "left", withFixedRng(0));

  assert(next.direction === "right", "opposite direction input should be ignored");
  assert(next.snake[0].x === running.snake[0].x + 1, "snake should continue forward when opposite input is sent");
}

export function runSelfTests() {
  console.group("Snake game logic self-tests");
  const results = [
    runCase("movement updates head and tail", testMovement),
    runCase("eating food grows snake and increments score", testGrowthAndScore),
    runCase("wall collision triggers game over", testWallCollision),
    runCase("self collision triggers game over", testSelfCollision),
    runCase("food placement never overlaps snake", testFoodPlacementNotOnSnake),
    runCase("opposite direction is ignored", testOppositeDirectionIgnored)
  ];
  const passed = results.filter(Boolean).length;
  const failed = results.length - passed;
  console.log(`Self-tests complete: ${passed} passed, ${failed} failed.`);
  console.groupEnd();
}
