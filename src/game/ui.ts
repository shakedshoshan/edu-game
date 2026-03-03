import { AdvancedDynamicTexture, Control, TextBlock, StackPanel, Rectangle } from '@babylonjs/gui';
import { GameManager, GameState } from './state';

export class UIOverlay {
  private _advancedTexture: AdvancedDynamicTexture;
  private _goldText: TextBlock;
  private _xpText: TextBlock;
  private _levelText: TextBlock;
  private _interactionPrompt: TextBlock;

  constructor() {
    this._advancedTexture = AdvancedDynamicTexture.CreateFullscreenUI('HUD');

    // Container for stats (Top Right)
    const statsContainer = new StackPanel();
    statsContainer.width = '200px';
    statsContainer.height = '150px';
    statsContainer.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_RIGHT;
    statsContainer.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
    statsContainer.paddingTop = '20px';
    statsContainer.paddingRight = '20px';
    this._advancedTexture.addControl(statsContainer);

    // Level display
    this._levelText = new TextBlock();
    this._levelText.text = 'Level: 1';
    this._levelText.color = '#FACC15'; // Yellow-400
    this._levelText.fontSize = 24;
    this._levelText.fontWeight = 'bold';
    this._levelText.height = '40px';
    this._levelText.textHorizontalAlignment = Control.HORIZONTAL_ALIGNMENT_RIGHT;
    statsContainer.addControl(this._levelText);

    // Gold display
    this._goldText = new TextBlock();
    this._goldText.text = 'Gold: 100';
    this._goldText.color = '#FBBF24'; // Amber-400
    this._goldText.fontSize = 20;
    this._goldText.height = '30px';
    this._goldText.textHorizontalAlignment = Control.HORIZONTAL_ALIGNMENT_RIGHT;
    statsContainer.addControl(this._goldText);

    // XP display
    this._xpText = new TextBlock();
    this._xpText.text = 'XP: 0 / 100';
    this._xpText.color = '#60A5FA'; // Blue-400
    this._xpText.fontSize = 18;
    this._xpText.height = '30px';
    this._xpText.textHorizontalAlignment = Control.HORIZONTAL_ALIGNMENT_RIGHT;
    statsContainer.addControl(this._xpText);

    // Interaction Prompt (Center)
    this._interactionPrompt = new TextBlock();
    this._interactionPrompt.text = 'Press [E] to Interact';
    this._interactionPrompt.color = 'white';
    this._interactionPrompt.fontSize = 24;
    this._interactionPrompt.isVisible = false;
    this._interactionPrompt.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
    this._interactionPrompt.top = '100px';
    this._advancedTexture.addControl(this._interactionPrompt);

    // Subscribe to state updates
    GameManager.getInstance().subscribe((state) => this._updateUI(state));
  }

  private _updateUI(state: GameState): void {
    this._levelText.text = `Level: ${state.level}`;
    this._goldText.text = `Gold: ${state.gold}`;
    this._xpText.text = `XP: ${state.xp} / ${state.level * 100}`;
  }

  public showInteractionPrompt(text: string): void {
    this._interactionPrompt.text = text;
    this._interactionPrompt.isVisible = true;
  }

  public hideInteractionPrompt(): void {
    this._interactionPrompt.isVisible = false;
  }
}
