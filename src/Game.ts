import {
  createEmptyBoard,
  getRandomShape,
  createTetromino,
  checkCollision,
  getGhostPosition,
  placePieceOnBoard,
  clearCompletedLines,
  getCompletedLines,
  calculateScore,
  getDropTime,
  getHighScore,
  saveHighScore
} from './utils';
import { GameState, TetrominoData, ThemeType, Position, AnimationData } from './types';
import { SHAPES } from './constants';

export class Game {
  private state: GameState;
  private animationData: AnimationData;
  private lastDropTime: number;
  private dropTimer: number;
  private animationFrameId: number | null;
  private onStateChange: ((state: GameState, animationData: AnimationData) => void) | null;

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

  private initializeState(): GameState {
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

  public setStateChangeListener(
    callback: (state: GameState, animationData: AnimationData) => void
  ): void {
    this.onStateChange = callback;
  }

  public getState(): GameState {
    return { ...this.state };
  }

  public getAnimationData(): AnimationData {
    return { ...this.animationData };
  }

  public start(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.state = this.initializeState();
    this.spawnPiece();
    this.lastDropTime = performance.now();
    this.gameLoop();
  }

  public restart(): void {
    this.start();
  }

  private gameLoop = (): void => {
    if (this.state.isGameOver) return;

    const now = performance.now();
    const deltaTime = now - this.lastDropTime;
    this.lastDropTime = now;

    if (!this.state.isPaused && !this.animationData.isAnimating) {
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

  private notifyStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange(this.state, this.animationData);
    }
  }

  private spawnPiece(): void {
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

  public moveLeft(): void {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;
    
    if (!checkCollision(this.state.board, this.state.currentPiece, -1, 0)) {
      this.state.currentPiece.position.x--;
      this.notifyStateChange();
    }
  }

  public moveRight(): void {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;
    
    if (!checkCollision(this.state.board, this.state.currentPiece, 1, 0)) {
      this.state.currentPiece.position.x++;
      this.notifyStateChange();
    }
  }

  public moveDown(): void {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;
    
    if (!checkCollision(this.state.board, this.state.currentPiece, 0, 1)) {
      this.state.currentPiece.position.y++;
      this.dropTimer = 0;
      this.notifyStateChange();
    }
  }

  public hardDrop(): void {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;

    const ghostPos = getGhostPosition(this.state.board, this.state.currentPiece);
    const dropDistance = ghostPos.y - this.state.currentPiece.position.y;
    
    this.state.score += dropDistance * 2;
    this.state.currentPiece.position.y = ghostPos.y;
    
    this.lockPiece();
  }

  private dropPiece(): void {
    if (!this.state.currentPiece) return;

    if (!checkCollision(this.state.board, this.state.currentPiece, 0, 1)) {
      this.state.currentPiece.position.y++;
    } else {
      this.lockPiece();
    }
  }

  private lockPiece(): void {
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

  private finishLineClear(): void {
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

  public rotate(): void {
    if (this.state.isPaused || this.state.isGameOver || !this.state.currentPiece || this.animationData.isAnimating) return;

    const shape = this.state.currentPiece.shape;
    const currentRotation = this.state.currentPiece.rotation;
    const maxRotations = SHAPES[shape].length;
    const newRotation = (currentRotation + 1) % maxRotations;

    const testPiece: TetrominoData = {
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

  public hold(): void {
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

  public togglePause(): void {
    if (this.state.isGameOver) return;
    this.state.isPaused = !this.state.isPaused;
    this.notifyStateChange();
  }

  private gameOver(): void {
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

  public toggleTheme(): void {
    this.state.theme = this.state.theme === 'classic' ? 'neon' : 'classic';
    this.notifyStateChange();
  }

  public getGhostPosition(): Position | null {
    if (!this.state.currentPiece) return null;
    return getGhostPosition(this.state.board, this.state.currentPiece);
  }
}
