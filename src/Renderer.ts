import { GameState, TetrominoData, AnimationData, Position } from './types';
import { COLORS, BLOCK_SIZE, BOARD_WIDTH, BOARD_HEIGHT, SHAPES } from './constants';
import { getCurrentShapeMatrix } from './utils';

export class Renderer {
  private gameCanvas: HTMLCanvasElement;
  private gameCtx: CanvasRenderingContext2D;
  private nextCanvas: HTMLCanvasElement;
  private nextCtx: CanvasRenderingContext2D;
  private holdCanvas: HTMLCanvasElement;
  private holdCtx: CanvasRenderingContext2D;
  private scoreElement: HTMLElement;
  private levelElement: HTMLElement;
  private highScoreElement: HTMLElement;
  private gameOverElement: HTMLElement;
  private finalScoreElement: HTMLElement;
  private finalHighScoreElement: HTMLElement;
  private pauseScreenElement: HTMLElement;
  private themeButton: HTMLElement;
  private bodyElement: HTMLElement;

  constructor() {
    this.gameCanvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.nextCanvas = document.getElementById('next-canvas') as HTMLCanvasElement;
    this.holdCanvas = document.getElementById('hold-canvas') as HTMLCanvasElement;
    this.scoreElement = document.getElementById('score') as HTMLElement;
    this.levelElement = document.getElementById('level') as HTMLElement;
    this.highScoreElement = document.getElementById('high-score') as HTMLElement;
    this.gameOverElement = document.getElementById('game-over') as HTMLElement;
    this.finalScoreElement = document.getElementById('final-score') as HTMLElement;
    this.finalHighScoreElement = document.getElementById('final-high-score') as HTMLElement;
    this.pauseScreenElement = document.getElementById('pause-screen') as HTMLElement;
    this.themeButton = document.getElementById('theme-btn') as HTMLElement;
    this.bodyElement = document.body;

    this.gameCtx = this.gameCanvas.getContext('2d') as CanvasRenderingContext2D;
    this.nextCtx = this.nextCanvas.getContext('2d') as CanvasRenderingContext2D;
    this.holdCtx = this.holdCanvas.getContext('2d') as CanvasRenderingContext2D;
  }

  public render(state: GameState, animationData: AnimationData, ghostPosition: Position | null): void {
    this.updateUI(state);
    this.updateTheme(state);
    this.drawGameBoard(state, animationData, ghostPosition);
    this.drawNextPiece(state);
    this.drawHoldPiece(state);
    this.updateGameOverScreen(state);
    this.updatePauseScreen(state);
  }

  private updateTheme(state: GameState): void {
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

  private updateUI(state: GameState): void {
    this.scoreElement.textContent = state.score.toString();
    this.levelElement.textContent = state.level.toString();
    this.highScoreElement.textContent = state.highScore.toString();
  }

  private drawGameBoard(
    state: GameState,
    animationData: AnimationData,
    ghostPosition: Position | null
  ): void {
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
            board[row][col] as string,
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

  private drawGrid(): void {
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

  private drawBlock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    shape: string,
    theme: string,
    isAnimating: boolean = false,
    animationFrame: number = 0
  ): void {
    const color = COLORS[shape][theme as 'classic' | 'neon'];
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

  private drawGhostPiece(piece: TetrominoData, ghostPos: Position, theme: string): void {
    const shapeMatrix = getCurrentShapeMatrix(piece);
    const color = COLORS[piece.shape][theme as 'classic' | 'neon'];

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

  private drawGhostBlock(x: number, y: number, color: string): void {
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

  private drawCurrentPiece(piece: TetrominoData, theme: string): void {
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

  private drawNextPiece(state: GameState): void {
    const { nextPiece, theme } = state;
    if (!nextPiece) return;

    this.holdCtx.fillStyle = theme === 'classic' ? '#0f0f1a' : '#0a0a15';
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

  private drawHoldPiece(state: GameState): void {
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

  private drawSmallBlock(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    shape: string,
    theme: string
  ): void {
    const color = COLORS[shape][theme as 'classic' | 'neon'];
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

  private updateGameOverScreen(state: GameState): void {
    if (state.isGameOver) {
      this.gameOverElement.classList.remove('hidden');
      this.finalScoreElement.textContent = state.score.toString();
      this.finalHighScoreElement.textContent = state.highScore.toString();
    } else {
      this.gameOverElement.classList.add('hidden');
    }
  }

  private updatePauseScreen(state: GameState): void {
    if (state.isPaused && !state.isGameOver) {
      this.pauseScreenElement.classList.remove('hidden');
    } else {
      this.pauseScreenElement.classList.add('hidden');
    }
  }
}
