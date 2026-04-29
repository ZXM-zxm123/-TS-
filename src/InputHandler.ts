import { Game } from './Game';

export class InputHandler {
  private game: Game;
  private keysPressed: Set<string>;
  private lastMoveTime: number;
  private moveDelay: number;
  private moveInterval: number;

  constructor(game: Game) {
    this.game = game;
    this.keysPressed = new Set();
    this.lastMoveTime = 0;
    this.moveDelay = 150;
    this.moveInterval = 40;

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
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
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    
    if (['arrowleft', 'arrowright', 'arrowdown', 'arrowup', ' ', 'c', 'p'].includes(key)) {
      e.preventDefault();
    }

    if (this.keysPressed.has(key)) return;
    this.keysPressed.add(key);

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

  private handleKeyUp(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    this.keysPressed.delete(key);
  }

  public update(): void {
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
