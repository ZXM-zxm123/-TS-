export interface Position {
  x: number;
  y: number;
}

export interface TetrominoData {
  shape: string;
  rotation: number;
  position: Position;
}

export interface GameState {
  board: (string | null)[][];
  currentPiece: TetrominoData | null;
  nextPiece: TetrominoData | null;
  holdPiece: string | null;
  canHold: boolean;
  score: number;
  level: number;
  linesCleared: number;
  highScore: number;
  isGameOver: boolean;
  isPaused: boolean;
  theme: ThemeType;
}

export type ThemeType = 'classic' | 'neon';

export interface AnimationData {
  linesToClear: number[];
  animationFrame: number;
  isAnimating: boolean;
}
