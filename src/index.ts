import { Game } from './Game';
import { Renderer } from './Renderer';
import { InputHandler } from './InputHandler';
import { GameState, AnimationData } from './types';

class TetrisApp {
  private game: Game;
  private renderer: Renderer;
  private inputHandler: InputHandler;
  private animationFrameId: number | null;

  constructor() {
    this.game = new Game();
    this.renderer = new Renderer();
    this.inputHandler = new InputHandler(this.game);
    this.animationFrameId = null;

    this.game.setStateChangeListener(this.onGameStateChange.bind(this));
  }

  private onGameStateChange(state: GameState, animationData: AnimationData): void {
    const ghostPosition = this.game.getGhostPosition();
    this.renderer.render(state, animationData, ghostPosition);
  }

  public start(): void {
    this.game.start();
    this.gameLoop();
  }

  private gameLoop = (): void => {
    this.inputHandler.update();
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  public stop(): void {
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
