import { Scene, Vector3, Ray, Mesh, KeyboardEventTypes, TransformNode, Animation, QuadraticEase, EasingFunction } from '@babylonjs/core';
import { UIOverlay } from './ui';
import { GameManager, GameLocation } from './state';

export interface InteractiveMesh extends Mesh {
  onInteract?: () => void;
  interactionPrompt?: string;
}

export class InteractionManager {
  private _scene: Scene;
  private _playerRoot: TransformNode;
  private _ui: UIOverlay;
  private _currentInteractive: InteractiveMesh | null = null;
  private _interactionDistance = 4;

  constructor(scene: Scene, playerRoot: TransformNode, ui: UIOverlay) {
    this._scene = scene;
    this._playerRoot = playerRoot;
    this._ui = ui;

    // Listen to [E] key
    this._scene.onKeyboardObservable.add((kbInfo) => {
      if (kbInfo.type === KeyboardEventTypes.KEYDOWN && kbInfo.event.key.toLowerCase() === 'e') {
        this._handleInteraction();
      }
    });

    // Check for interactive objects every frame
    this._scene.onBeforeRenderObservable.add(() => {
      this._checkRaycast();
    });
  }

  private _checkRaycast(): void {
    // Raycast from player center forward
    const forward = this._playerRoot.forward.clone().normalize();
    const origin = this._playerRoot.position.add(new Vector3(0, 1, 0)); // Chest height
    const ray = new Ray(origin, forward, this._interactionDistance);

    const pickInfo = this._scene.pickWithRay(ray, (mesh) => mesh.metadata?.isInteractive === true);

    if (pickInfo?.hit) {
      const mesh = pickInfo.pickedMesh as InteractiveMesh;
      this._currentInteractive = mesh;
      const prompt = mesh.metadata?.prompt || 'Press [E] to Interact';
      this._ui.showInteractionPrompt(prompt);
    } else {
      this._currentInteractive = null;
      this._ui.hideInteractionPrompt();
    }
  }

  private _handleInteraction(): void {
    if (!this._currentInteractive) return;

    const metadata = this._currentInteractive.metadata;
    
    // 1. Door Logic
    if (metadata.type === 'door') {
      console.log('Entering House...');
      GameManager.getInstance().setLocation(GameLocation.HOUSE_INTERIOR);
    }
    
    if (metadata.type === 'door_exit') {
      console.log('Returning to Lobby...');
      GameManager.getInstance().setLocation(GameLocation.LOBBY);
    }

    // 2. Portal Logic
    if (metadata.type === 'portal') {
      console.log(`Entering portal to: ${metadata.courseName}`);
      GameManager.getInstance().setLocation(GameLocation.COURSE_WORLD);
      // Transition logic (e.g., scene reload/fade out)
    }

    // 3. Shop NPC logic
    if (metadata.type === 'npc' && metadata.subType === 'shop') {
      console.log('Entering Store...');
      GameManager.getInstance().setLocation(GameLocation.STORE_INTERIOR);
    }

    // Call custom interaction if defined
    if (this._currentInteractive.onInteract) {
      this._currentInteractive.onInteract();
    }
  }

  private _animateDoor(door: Mesh): void {
    const isOpen = door.metadata.isOpen || false;
    const targetRotation = isOpen ? 0 : Math.PI / 2; // Open 90 degrees
    
    const animation = new Animation(
      'doorOpen',
      'rotation.y',
      30,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const keys = [
      { frame: 0, value: door.rotation.y },
      { frame: 30, value: targetRotation }
    ];
    animation.setKeys(keys);

    const easingFunction = new QuadraticEase();
    easingFunction.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);
    animation.setEasingFunction(easingFunction);

    door.animations = [animation];
    this._scene.beginAnimation(door, 0, 30);
    
    door.metadata.isOpen = !isOpen;
    door.metadata.prompt = isOpen ? 'Press [E] to Open' : 'Press [E] to Close';
  }
}
