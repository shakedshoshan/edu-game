export enum GameLocation {
  LOBBY = 'LOBBY',
  HOUSE_INTERIOR = 'HOUSE_INTERIOR',
  STORE_INTERIOR = 'STORE_INTERIOR',
  COURSE_WORLD = 'COURSE_WORLD',
}

export interface GameState {
  gold: number;
  xp: number;
  level: number;
  currentLocation: GameLocation;
  playerName: string;
}

export class GameManager {
  private static _instance: GameManager;
  private _state: GameState;
  private _listeners: ((state: GameState) => void)[] = [];

  private constructor() {
    this._state = {
      gold: 100,
      xp: 0,
      level: 1,
      currentLocation: GameLocation.LOBBY,
      playerName: 'Student',
    };
  }

  public static getInstance(): GameManager {
    if (!GameManager._instance) {
      GameManager._instance = new GameManager();
    }
    return GameManager._instance;
  }

  public get state(): GameState {
    return { ...this._state };
  }

  public addGold(amount: number): void {
    this._state.gold += amount;
    this._notify();
  }

  public addXP(amount: number): void {
    this._state.xp += amount;
    // Simple level up logic
    const nextLevelThreshold = this._state.level * 100;
    if (this._state.xp >= nextLevelThreshold) {
      this._state.level++;
      console.log(`Leveled up to ${this._state.level}!`);
    }
    this._notify();
  }

  public setLocation(location: GameLocation): void {
    this._state.currentLocation = location;
    this._notify();
  }

  public subscribe(callback: (state: GameState) => void): () => void {
    this._listeners.push(callback);
    callback(this.state);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== callback);
    };
  }

  private _notify(): void {
    this._listeners.forEach((l) => l(this.state));
  }
}
