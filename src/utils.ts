import { SHAPES, SHAPE_NAMES, BOARD_WIDTH, BOARD_HEIGHT } from './constants';
import { Position, TetrominoData } from './types';

export function createEmptyBoard(): (string | null)[][] {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
}

export function getRandomShape(): string {
  return SHAPE_NAMES[Math.floor(Math.random() * SHAPE_NAMES.length)];
}

export function createTetromino(shape: string): TetrominoData {
  const shapeMatrix = SHAPES[shape][0];
  const offsetX = Math.floor((BOARD_WIDTH - shapeMatrix[0].length) / 2);
  return {
    shape,
    rotation: 0,
    position: { x: offsetX, y: 0 }
  };
}

export function getCurrentShapeMatrix(piece: TetrominoData): number[][] {
  return SHAPES[piece.shape][piece.rotation];
}

export function checkCollision(
  board: (string | null)[][],
  piece: TetrominoData,
  offsetX: number = 0,
  offsetY: number = 0
): boolean {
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

export function getGhostPosition(
  board: (string | null)[][],
  piece: TetrominoData
): Position {
  let ghostY = piece.position.y;
  
  while (!checkCollision(board, { ...piece, position: { ...piece.position, y: ghostY + 1 } })) {
    ghostY++;
  }

  return { x: piece.position.x, y: ghostY };
}

export function placePieceOnBoard(
  board: (string | null)[][],
  piece: TetrominoData
): (string | null)[][] {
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

export function clearCompletedLines(
  board: (string | null)[][]
): { newBoard: (string | null)[][]; linesCleared: number } {
  const newBoard = board.filter(row => row.some(cell => cell === null));
  const linesCleared = BOARD_HEIGHT - newBoard.length;

  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null));
  }

  return { newBoard, linesCleared };
}

export function getCompletedLines(board: (string | null)[][]): number[] {
  const lines: number[] = [];
  for (let row = 0; row < board.length; row++) {
    if (board[row].every(cell => cell !== null)) {
      lines.push(row);
    }
  }
  return lines;
}

export function calculateScore(linesCleared: number, level: number): number {
  const basePoints = [0, 100, 300, 500, 800][linesCleared] || 0;
  return basePoints * level;
}

export function getDropTime(level: number): number {
  const baseTime = 800;
  const decrease = Math.min(level - 1, 18) * 50;
  return Math.max(baseTime - decrease, 100);
}

export function getHighScore(): number {
  try {
    const saved = localStorage.getItem('tetris-high-score');
    return saved ? parseInt(saved, 10) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): void {
  try {
    localStorage.setItem('tetris-high-score', score.toString());
  } catch {
    // 忽略存储错误
  }
}
