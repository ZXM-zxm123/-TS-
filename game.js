const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const BLOCK_SIZE = 30;

const SHAPES = {
  I: [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]]
  ],
  O: [
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]]
  ],
  T: [
    [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 1, 0], [0, 1, 0]]
  ],
  L: [
    [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
    [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
    [[1, 1, 0], [0, 1, 0], [0, 1, 0]]
  ],
  J: [
    [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
    [[0, 1, 0], [0, 1, 0], [1, 1, 0]]
  ],
  S: [
    [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
    [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [0, 1, 0]]
  ],
  Z: [
    [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
    [[0, 1, 0], [1, 1, 0], [1, 0, 0]]
  ]
};

const COLORS = {
  I: { classic: '#00f0f0', neon: '#00ffff' },
  O: { classic: '#f0f000', neon: '#ffff00' },
  T: { classic: '#a000f0', neon: '#ff00ff' },
  L: { classic: '#f0a000', neon: '#ffaa00' },
  J: { classic: '#0000f0', neon: '#0088ff' },
  S: { classic: '#00f000', neon: '#00ff00' },
  Z: { classic: '#f00000', neon: '#ff0044' }
};

const SHAPE_NAMES = ['I', 'O', 'T', 'L', 'J', 'S', 'Z'];

function createEmptyBoard() {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
}

function getRandomShape() {
  return SHAPE_NAMES[Math.floor(Math.random() * SHAPE_NAMES.length)];
}

function createTetromino(shape) {
  const shapeMatrix = SHAPES[shape][0];
  const offsetX = Math.floor((BOARD_WIDTH - shapeMatrix[0].length) / 2);
  return {
    shape,
    rotation: 0,
    position: { x: offsetX, y: 0 }
  };
}

function getCurrentShapeMatrix(piece) {
  return SHAPES[piece.shape][piece.rotation];
}

function checkCollision(board, piece, offsetX = 0, offsetY = 0) {
  const shapeMatrix = getCurrentShapeMatrix(piece);
  const { position } = piece;

  for (let row = 0; row < shapeMatrix.length; row++) {
    for (let col = 0; col < shapeMatrix[row].length; col++) {
      if (shapeMatrix[row][col] !== 0) {
        const newX = position.x + col + offsetX;
        const newY = position.y + row + offsetY;

        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return true;
        }

        if (newY >= 0 && board[newY][newX] !== null) {
          return true;
        }
      }
    }
  }

  return false;
}

function getGhostPosition(board, piece) {
  let ghostY = piece.position.y;
  
  while (!checkCollision(board, { ...piece, position: { ...piece.position, y: ghostY + 1 } })) {
    ghostY++;
  }

  return { x: piece.position.x, y: ghostY };
}

function placePieceOnBoard(board, piece) {
  const newBoard = board.map(row => [...row]);
  const shapeMatrix = getCurrentShapeMatrix(piece);
  const { position, shape } = piece;

  for (let row = 0; row < shapeMatrix.length; row++) {
    for (let col = 0; col < shapeMatrix[row].length; col++) {
      if (shapeMatrix[row][col] !== 0) {
        const boardY = position.y + row;
        const boardX = position.x + col;
        
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          newBoard[boardY][boardX] = shape;
        }
      }
    }
  }

  return newBoard;
}

function clearCompletedLines(board) {
  const newBoard = board.filter(row => row.some(cell => cell === null));
  const linesCleared = BOARD_HEIGHT - newBoard.length;

  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null));
  }

  return { newBoard, linesCleared };
}

function getCompletedLines(board) {
  const lines = [];
  for (let row = 0; row < board.length; row++) {
    if (board[row].every(cell => cell !== null)) {
      lines.push(row);
    }
  }
  return lines;
}

function calculateScore(linesCleared, level) {
  const basePoints = [0, 100, 300, 500, 800][linesCleared] || 0;
  return basePoints * level;
}

function getDropTime(level) {
  const baseTime = 800;
  const decrease = Math.min(level - 1, 18) * 50;
  return Math.max(baseTime - decrease, 100);
}

function getHighScore() {
  try {
    const saved = localStorage.getItem('tetris-high-score');
    return saved ? parseInt(saved, 10) : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score) {
  try {
    localStorage.setItem('tetris-high-score', score.toString());
  } catch {
    // 忽略存储错误
  }
}

class Game {
  constructor() {
    this.state = this.initializeState();
    this.animationData = {
      linesToClear: [],
      animationFrame: 0,
      isAnimating: false
    };
    this.lastDropTime = 0;
    this.dropTimer = 0;
    this.animationFrameId = null;
    this.onStateChange = null;
  }

  initializeState() {
    const highScore = getHighScore();
    return {
      board: createEmptyBoard(),
      currentPiece: null,
      nextPiece: createTetromino(getRandomShape()),
      holdPiece: null,
      canHold: true,
      score: 0,
      level: 1,
      linesCleared: 0,
      highScore,
      isGameOver: false,
      isPaused: false,
      theme: 'neon'
    };
  }

  setStateChangeListener(callback) {
    this.onStateChange = callback;
  }

  getState() {
    return { ...this.state };
  }

  getAnimationData() {
    return { ...this.animationData };
  }

  start() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.state = this.initializeState();
    this.spawnPiece();
    this.lastDropTime = performance.now();
    this.gameLoop();
  }

  restart() {
    this.start();
  }

  gameLoop = () => {
    if (this.state.isGameOver) return;
    if (this.state.isPaused) return;

    const now = performance.now();
    const deltaTime = now - this.lastDropTime;
    this.lastDropTime = now;

    if (!this.animationData.isAnimating) {
      this.dropTimer += deltaTime;
      const dropTime = getDropTime(this.state.level);

      if (this.dropTimer >= dropTime) {
        this.dropPiece();
        this.dropTimer = 0;
      }
    }

    if (this.animationData.isAnimating) {
      this.animationData.animationFrame++;
      if (this.animationData.animationFrame > 10) {
        this.finishLineClear();
      }
    }

    this.notifyStateChange();
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  notifyStateChange() {
    if (this.onStateChange) {
      this.onStateChange(this.state, this.animationData);
    }
  }

  spawnPiece() {
    if (!this.state.nextPiece) {
      this.state.nextPiece = createTetromino(getRandomShape());
    }

    this.state.currentPiece = { ...this.state.nextPiece };
    this.state.nextPiece = createTetromino(getRandomShape());
    this.state.canHold = true;

    if (checkCollision(this.state.board, this.state.currentPiece)) {
      this.gameOver();
    }
  }

  moveLeft() {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;
    
    if (!checkCollision(this.state.board, this.state.currentPiece, -1, 0)) {
      this.state.currentPiece.position.x--;
      this.notifyStateChange();
    }
  }

  moveRight() {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;
    
    if (!checkCollision(this.state.board, this.state.currentPiece, 1, 0)) {
      this.state.currentPiece.position.x++;
      this.notifyStateChange();
    }
  }

  moveDown() {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;
    
    if (!checkCollision(this.state.board, this.state.currentPiece, 0, 1)) {
      this.state.currentPiece.position.y++;
      this.dropTimer = 0;
      this.notifyStateChange();
    }
  }

  hardDrop() {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;

    const ghostPos = getGhostPosition(this.state.board, this.state.currentPiece);
    const dropDistance = ghostPos.y - this.state.currentPiece.position.y;
    
    this.state.score += dropDistance * 2;
    this.state.currentPiece.position.y = ghostPos.y;
    
    this.lockPiece();
  }

  dropPiece() {
    if (!this.state.currentPiece) return;

    if (!checkCollision(this.state.board, this.state.currentPiece, 0, 1)) {
      this.state.currentPiece.position.y++;
    } else {
      this.lockPiece();
    }
  }

  lockPiece() {
    if (!this.state.currentPiece) return;

    this.state.board = placePieceOnBoard(this.state.board, this.state.currentPiece);
    
    const completedLines = getCompletedLines(this.state.board);
    
    if (completedLines.length > 0) {
      this.animationData = {
        linesToClear: completedLines,
        animationFrame: 0,
        isAnimating: true
      };
    } else {
      this.spawnPiece();
    }
  }

  finishLineClear() {
    const linesCleared = this.animationData.linesToClear.length;
    const { newBoard } = clearCompletedLines(this.state.board);
    
    this.state.board = newBoard;
    this.state.linesCleared += linesCleared;
    this.state.score += calculateScore(linesCleared, this.state.level);
    
    const newLevel = Math.floor(this.state.linesCleared / 10) + 1;
    if (newLevel > this.state.level) {
      this.state.level = newLevel;
    }
    
    this.animationData = {
      linesToClear: [],
      animationFrame: 0,
      isAnimating: false
    };
    
    this.spawnPiece();
  }

  rotate() {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;

    const shape = this.state.currentPiece.shape;
    const currentRotation = this.state.currentPiece.rotation;
    const maxRotations = SHAPES[shape].length;
    const newRotation = (currentRotation + 1) % maxRotations;

    const testPiece = {
      ...this.state.currentPiece,
      rotation: newRotation
    };

    const kicks = [
      { x: 0, y: 0 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: -1, y: -1 },
      { x: 1, y: -1 }
    ];

    for (const kick of kicks) {
      const kickedPiece = {
        ...testPiece,
        position: {
          x: testPiece.position.x + kick.x,
          y: testPiece.position.y + kick.y
        }
      };

      if (!checkCollision(this.state.board, kickedPiece)) {
        this.state.currentPiece = kickedPiece;
        this.notifyStateChange();
        return;
      }
    }
  }

  hold() {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || !this.state.canHold || this.animationData.isAnimating) return;

    const currentShape = this.state.currentPiece.shape;
    
    if (this.state.holdPiece) {
      const tempShape = this.state.holdPiece;
      this.state.holdPiece = currentShape;
      this.state.currentPiece = createTetromino(tempShape);
    } else {
      this.state.holdPiece = currentShape;
      this.spawnPiece();
    }
    
    this.state.canHold = false;
    this.notifyStateChange();
  }

  togglePause() {
    if (this.state.isGameOver) return;
    
    if (this.state.isPaused) {
      this.state.isPaused = false;
      this.lastDropTime = performance.now();
      this.gameLoop();
    } else {
      this.state.isPaused = true;
      if (this.animationFrameId !== null) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    }
    
    this.notifyStateChange();
  }

  gameOver() {
    this.state.isGameOver = true;
    
    if (this.state.score > this.state.highScore) {
      this.state.highScore = this.state.score;
      saveHighScore(this.state.score);
    }
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    this.notifyStateChange();
  }

  toggleTheme() {
    this.state.theme = this.state.theme === 'classic' ? 'neon' : 'classic';
    this.notifyStateChange();
  }

  quit() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    this.state = this.initializeState();
    this.state.isGameOver = true;
    this.state.isPaused = false;
    this.notifyStateChange();
  }

  getGhostPosition() {
    if (!this.state.currentPiece) return null;
    return getGhostPosition(this.state.board, this.state.currentPiece);
  }
}

class Renderer {
  constructor() {
    this.gameCanvas = document.getElementById('game-canvas');
    this.nextCanvas = document.getElementById('next-canvas');
    this.holdCanvas = document.getElementById('hold-canvas');
    this.scoreElement = document.getElementById('score');
    this.levelElement = document.getElementById('level');
    this.highScoreElement = document.getElementById('high-score');
    this.gameOverElement = document.getElementById('game-over');
    this.finalScoreElement = document.getElementById('final-score');
    this.finalHighScoreElement = document.getElementById('final-high-score');
    this.pauseScreenElement = document.getElementById('pause-screen');
    this.themeButton = document.getElementById('theme-btn');
    this.pauseButton = document.getElementById('pause-btn');
    this.bodyElement = document.body;

    this.gameCtx = this.gameCanvas.getContext('2d');
    this.nextCtx = this.nextCanvas.getContext('2d');
    this.holdCtx = this.holdCanvas.getContext('2d');
  }

  render(state, animationData, ghostPosition) {
    this.updateUI(state);
    this.updateTheme(state);
    this.updatePauseButton(state);
    this.drawGameBoard(state, animationData, ghostPosition);
    this.drawNextPiece(state);
    this.drawHoldPiece(state);
    this.updateGameOverScreen(state);
    this.updatePauseScreen(state);
  }

  updatePauseButton(state) {
    if (this.pauseButton) {
      if (state.isGameOver) {
        this.pauseButton.disabled = true;
        this.pauseButton.textContent = '暂停';
        this.pauseButton.classList.remove('paused');
      } else {
        this.pauseButton.disabled = false;
        if (state.isPaused) {
          this.pauseButton.textContent = '继续';
          this.pauseButton.classList.add('paused');
        } else {
          this.pauseButton.textContent = '暂停';
          this.pauseButton.classList.remove('paused');
        }
      }
    }
  }

  updateTheme(state) {
    if (state.theme === 'classic') {
      this.bodyElement.classList.remove('neon-theme');
      this.bodyElement.classList.add('classic-theme');
      this.themeButton.textContent = '霓虹';
    } else {
      this.bodyElement.classList.remove('classic-theme');
      this.bodyElement.classList.add('neon-theme');
      this.themeButton.textContent = '经典';
    }
  }

  updateUI(state) {
    this.scoreElement.textContent = state.score.toString();
    this.levelElement.textContent = state.level.toString();
    this.highScoreElement.textContent = state.highScore.toString();
  }

  drawGameBoard(state, animationData, ghostPosition) {
    const { board, currentPiece, theme } = state;
    
    this.gameCtx.fillStyle = theme === 'classic' ? '#0f0f1a' : '#0a0a15';
    this.gameCtx.fillRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);

    this.drawGrid();

    for (let row = 0; row < BOARD_HEIGHT; row++) {
      for (let col = 0; col < BOARD_WIDTH; col++) {
        if (board[row][col] !== null) {
          const isAnimating = animationData.linesToClear.includes(row) && animationData.isAnimating;
          this.drawBlock(
            this.gameCtx,
            col,
            row,
            board[row][col],
            theme,
            isAnimating,
            animationData.animationFrame
          );
        }
      }
    }

    if (currentPiece && ghostPosition) {
      this.drawGhostPiece(currentPiece, ghostPosition, theme);
    }

    if (currentPiece && !state.isPaused) {
      this.drawCurrentPiece(currentPiece, theme);
    }
  }

  drawGrid() {
    this.gameCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    this.gameCtx.lineWidth = 1;

    for (let x = 0; x <= BOARD_WIDTH; x++) {
      this.gameCtx.beginPath();
      this.gameCtx.moveTo(x * BLOCK_SIZE, 0);
      this.gameCtx.lineTo(x * BLOCK_SIZE, BOARD_HEIGHT * BLOCK_SIZE);
      this.gameCtx.stroke();
    }

    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      this.gameCtx.beginPath();
      this.gameCtx.moveTo(0, y * BLOCK_SIZE);
      this.gameCtx.lineTo(BOARD_WIDTH * BLOCK_SIZE, y * BLOCK_SIZE);
      this.gameCtx.stroke();
    }
  }

  drawBlock(ctx, x, y, shape, theme, isAnimating = false, animationFrame = 0) {
    const color = COLORS[shape][theme];
    const px = x * BLOCK_SIZE;
    const py = y * BLOCK_SIZE;
    const padding = 1;
    const size = BLOCK_SIZE - padding * 2;

    let alpha = 1;
    if (isAnimating) {
      alpha = Math.max(0, 1 - animationFrame * 0.1);
    }

    ctx.globalAlpha = alpha;

    ctx.fillStyle = color;
    ctx.fillRect(px + padding, py + padding, size, size);

    if (theme === 'neon') {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillRect(px + padding, py + padding, size, size);
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(px + padding, py + padding, size, 4);
    ctx.fillRect(px + padding, py + padding, 4, size);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(px + padding + size - 4, py + padding, 4, size);
    ctx.fillRect(px + padding, py + padding + size - 4, size, 4);

    ctx.globalAlpha = 1;
  }

  drawGhostPiece(piece, ghostPos, theme) {
    const shapeMatrix = getCurrentShapeMatrix(piece);
    const color = COLORS[piece.shape][theme];

    for (let row = 0; row < shapeMatrix.length; row++) {
      for (let col = 0; col < shapeMatrix[row].length; col++) {
        if (shapeMatrix[row][col] !== 0) {
          const x = ghostPos.x + col;
          const y = ghostPos.y + row;
          
          if (y >= 0) {
            this.drawGhostBlock(x, y, color);
          }
        }
      }
    }
  }

  drawGhostBlock(x, y, color) {
    const px = x * BLOCK_SIZE;
    const py = y * BLOCK_SIZE;
    const padding = 1;
    const size = BLOCK_SIZE - padding * 2;

    this.gameCtx.strokeStyle = color;
    this.gameCtx.lineWidth = 2;
    this.gameCtx.globalAlpha = 0.3;
    this.gameCtx.strokeRect(px + padding, py + padding, size, size);
    this.gameCtx.globalAlpha = 1;
  }

  drawCurrentPiece(piece, theme) {
    const shapeMatrix = getCurrentShapeMatrix(piece);
    const { position } = piece;

    for (let row = 0; row < shapeMatrix.length; row++) {
      for (let col = 0; col < shapeMatrix[row].length; col++) {
        if (shapeMatrix[row][col] !== 0) {
          const x = position.x + col;
          const y = position.y + row;
          
          if (y >= 0) {
            this.drawBlock(this.gameCtx, x, y, piece.shape, theme);
          }
        }
      }
    }
  }

  drawNextPiece(state) {
    const { nextPiece, theme } = state;
    if (!nextPiece) return;

    this.nextCtx.fillStyle = theme === 'classic' ? '#0f0f1a' : '#0a0a15';
    this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);

    const shapeMatrix = getCurrentShapeMatrix(nextPiece);
    const canvasWidth = this.nextCanvas.width;
    const canvasHeight = this.nextCanvas.height;
    const shapeWidth = shapeMatrix[0].length * BLOCK_SIZE;
    const shapeHeight = shapeMatrix.length * BLOCK_SIZE;

    const offsetX = (canvasWidth - shapeWidth) / 2;
    const offsetY = (canvasHeight - shapeHeight) / 2;

    for (let row = 0; row < shapeMatrix.length; row++) {
      for (let col = 0; col < shapeMatrix[row].length; col++) {
        if (shapeMatrix[row][col] !== 0) {
          const px = offsetX + col * BLOCK_SIZE;
          const py = offsetY + row * BLOCK_SIZE;
          this.drawSmallBlock(this.nextCtx, px, py, nextPiece.shape, theme);
        }
      }
    }
  }

  drawHoldPiece(state) {
    const { holdPiece, theme } = state;

    this.holdCtx.fillStyle = theme === 'classic' ? '#0f0f1a' : '#0a0a15';
    this.holdCtx.fillRect(0, 0, this.holdCanvas.width, this.holdCanvas.height);

    if (!holdPiece) return;

    const shapeMatrix = SHAPES[holdPiece][0];
    const canvasWidth = this.holdCanvas.width;
    const canvasHeight = this.holdCanvas.height;
    const shapeWidth = shapeMatrix[0].length * BLOCK_SIZE;
    const shapeHeight = shapeMatrix.length * BLOCK_SIZE;

    const offsetX = (canvasWidth - shapeWidth) / 2;
    const offsetY = (canvasHeight - shapeHeight) / 2;

    for (let row = 0; row < shapeMatrix.length; row++) {
      for (let col = 0; col < shapeMatrix[row].length; col++) {
        if (shapeMatrix[row][col] !== 0) {
          const px = offsetX + col * BLOCK_SIZE;
          const py = offsetY + row * BLOCK_SIZE;
          this.drawSmallBlock(this.holdCtx, px, py, holdPiece, theme);
        }
      }
    }
  }

  drawSmallBlock(ctx, px, py, shape, theme) {
    const color = COLORS[shape][theme];
    const padding = 1;
    const size = BLOCK_SIZE - padding * 2;

    ctx.fillStyle = color;
    ctx.fillRect(px + padding, py + padding, size, size);

    if (theme === 'neon') {
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fillRect(px + padding, py + padding, size, size);
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(px + padding, py + padding, size, 3);
    ctx.fillRect(px + padding, py + padding, 3, size);
  }

  updateGameOverScreen(state) {
    if (state.isGameOver) {
      this.gameOverElement.classList.remove('hidden');
      this.finalScoreElement.textContent = state.score.toString();
      this.finalHighScoreElement.textContent = state.highScore.toString();
    } else {
      this.gameOverElement.classList.add('hidden');
    }
  }

  updatePauseScreen(state) {
    if (state.isPaused && !state.isGameOver) {
      this.pauseScreenElement.classList.remove('hidden');
    } else {
      this.pauseScreenElement.classList.add('hidden');
    }
  }
}

class InputHandler {
  constructor(game) {
    this.game = game;
    this.keysPressed = new Set();
    this.lastMoveTime = 0;
    this.moveDelay = 150;
    this.moveInterval = 40;

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    document.addEventListener('keyup', this.handleKeyUp.bind(this));

    const restartButton = document.getElementById('restart-btn');
    if (restartButton) {
      restartButton.addEventListener('click', () => {
        this.game.restart();
      });
    }

    const themeButton = document.getElementById('theme-btn');
    if (themeButton) {
      themeButton.addEventListener('click', () => {
        this.game.toggleTheme();
      });
    }

    const pauseButton = document.getElementById('pause-btn');
    if (pauseButton) {
      pauseButton.addEventListener('click', () => {
        this.game.togglePause();
      });
    }

    const quitButton = document.getElementById('quit-btn');
    if (quitButton) {
      quitButton.addEventListener('click', () => {
        this.game.quit();
      });
    }

    const resumeButton = document.getElementById('resume-btn');
    if (resumeButton) {
      resumeButton.addEventListener('click', () => {
        this.game.togglePause();
      });
    }

    const quitGameButton = document.getElementById('quit-game-btn');
    if (quitGameButton) {
      quitGameButton.addEventListener('click', () => {
        this.game.quit();
      });
    }

    const quitToMenuButton = document.getElementById('quit-to-menu-btn');
    if (quitToMenuButton) {
      quitToMenuButton.addEventListener('click', () => {
        this.game.restart();
      });
    }
  }

  handleKeyDown(e) {
    const key = e.key.toLowerCase();
    const state = this.game.getState();
    
    if (['arrowleft', 'arrowright', 'arrowdown', 'arrowup', ' ', 'c', 'p'].includes(key)) {
      e.preventDefault();
    }

    if (this.keysPressed.has(key)) return;
    this.keysPressed.add(key);

    if (state.isPaused) {
      if (key === 'p') {
        this.game.togglePause();
      }
      return;
    }

    switch (key) {
      case 'arrowleft':
        this.game.moveLeft();
        break;
      case 'arrowright':
        this.game.moveRight();
        break;
      case 'arrowdown':
        this.game.moveDown();
        break;
      case 'arrowup':
        this.game.rotate();
        break;
      case ' ':
        this.game.hardDrop();
        break;
      case 'c':
        this.game.hold();
        break;
      case 'p':
        this.game.togglePause();
        break;
    }
  }

  handleKeyUp(e) {
    const key = e.key.toLowerCase();
    this.keysPressed.delete(key);
  }

  update() {
    const state = this.game.getState();
    
    if (state.isPaused || state.isGameOver) {
      return;
    }

    const now = performance.now();
    
    if (now - this.lastMoveTime > this.moveDelay) {
      if (this.keysPressed.has('arrowleft')) {
        this.game.moveLeft();
      }
      if (this.keysPressed.has('arrowright')) {
        this.game.moveRight();
      }
      if (this.keysPressed.has('arrowdown')) {
        this.game.moveDown();
      }
      this.lastMoveTime = now;
    }
  }
}

class TetrisApp {
  constructor() {
    this.game = new Game();
    this.renderer = new Renderer();
    this.inputHandler = new InputHandler(this.game);
    this.animationFrameId = null;

    this.game.setStateChangeListener(this.onGameStateChange.bind(this));
  }

  onGameStateChange(state, animationData) {
    const ghostPosition = this.game.getGhostPosition();
    this.renderer.render(state, animationData, ghostPosition);
  }

  start() {
    this.game.start();
    this.gameLoop();
  }

  gameLoop = () => {
    this.inputHandler.update();
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new TetrisApp();
  app.start();
});
