import { Vector3, Scene, KeyboardEventTypes, PointerEventTypes, TransformNode, Ray, Color3, StandardMaterial, MeshBuilder, FollowCamera } from '@babylonjs/core';

export class PlayerController {
  private _scene: Scene;
  private _playerRoot: TransformNode;
  private _playerMesh: TransformNode;
  private _input: { [key: string]: boolean } = {};
  
  // Movement settings
  private readonly _walkSpeed = 0.12;
  private readonly _runSpeed = 0.25;
  private readonly _rotationSpeed = 0.08;
  private readonly _mouseSensitivity = 0.002;
  private readonly _jumpForce = 0.22;
  private readonly _gravity = -0.01;

  // Coyote Time settings
  private readonly _coyoteTimeMax = 150; // ms
  private _lastTimeGrounded = Date.now();

  // State
  private _velocity = Vector3.Zero();
  private _isGrounded = true;
  private _isRunning = false;

  constructor(scene: Scene, playerRoot: TransformNode) {
    this._scene = scene;
    this._playerRoot = playerRoot;
    
    // Disable rotationQuaternion to allow Euler rotation.y
    this._playerRoot.rotationQuaternion = null;

    // Find mesh child for visuals/pivot
    const children = playerRoot.getChildren();
    if (children && children.length > 0) {
      this._playerMesh = children[0] as TransformNode;
    } else {
      // Fallback
      this._playerMesh = playerRoot;
    }

    // Setup input listeners
    this._setupInput();
    this._setupMouse();

    // Register movement update
    this._scene.onBeforeRenderObservable.add(() => {
      this._updateMovement();
      this._updateCameraRaycast();
    });
  }

  private _setupInput(): void {
    this._scene.onKeyboardObservable.add((kbInfo) => {
      switch (kbInfo.type) {
        case KeyboardEventTypes.KEYDOWN:
          this._input[kbInfo.event.key.toLowerCase()] = true;
          if (kbInfo.event.shiftKey) this._isRunning = true;
          break;
        case KeyboardEventTypes.KEYUP:
          this._input[kbInfo.event.key.toLowerCase()] = false;
          if (!kbInfo.event.shiftKey) this._isRunning = false;
          break;
      }
    });
  }

  private _setupMouse(): void {
    this._scene.onPointerObservable.add((pointerInfo) => {
      if (pointerInfo.type === PointerEventTypes.POINTERMOVE) {
        // Only rotate if the pointer is locked
        if (this._scene.getEngine().isPointerLock) {
          const event = pointerInfo.event as MouseEvent;
          
          // Rotate player horizontally (X-axis mouse move rotates around Y-axis)
          this._playerRoot.rotation.y += event.movementX * this._mouseSensitivity;

          // Adjust camera height (vertical mouse move)
          const camera = this._scene.activeCamera;
          if (camera && camera instanceof FollowCamera) {
             // Inverting Y for natural movement
             camera.heightOffset -= event.movementY * 0.02;
             // Clamping the height offset to keep vision reasonable
             camera.heightOffset = Math.max(1, Math.min(12, camera.heightOffset));
          }
        }
      }
    });
  }

  private _updateMovement(): void {
    const currentMoveSpeed = this._isRunning ? this._runSpeed : this._walkSpeed;
    const moveVector = Vector3.Zero();

    // Determine move direction
    if (this._input['w']) moveVector.z = 1;
    if (this._input['s']) moveVector.z = -1;
    if (this._input['a']) moveVector.x = -1;
    if (this._input['d']) moveVector.x = 1;

    // Movement rotation & positioning
    if (moveVector.length() > 0) {
      // Normalize to prevent faster diagonal movement
      moveVector.normalize();

      // Get direction vectors relative to player rotation
      const forward = this._playerRoot.forward.scale(moveVector.z);
      const right = this._playerRoot.right.scale(moveVector.x);
      
      const rotatedMove = forward.add(right);
      
      this._playerRoot.position.addInPlace(rotatedMove.scale(currentMoveSpeed));
    }

    // Gravity & Ground Check
    this._applyGravity();

    // Jumping with Coyote Time
    const canJump = this._isGrounded || (Date.now() - this._lastTimeGrounded < this._coyoteTimeMax);
    if (canJump && this._input[' ']) {
      this._velocity.y = this._jumpForce;
      this._isGrounded = false;
      this._lastTimeGrounded = 0; // Prevent double jump within coyote time
    }
  }

  private _applyGravity(): void {
    // Raycast down to check ground - Start higher and look lower
    const rayOrigin = this._playerRoot.position.add(new Vector3(0, 1.0, 0));
    const ray = new Ray(rayOrigin, new Vector3(0, -1, 0), this._isGrounded ? 1.5 : 4.0); 
    
  const pickInfo = this._scene.pickWithRay(ray, (mesh) => {
    return mesh.isPickable && (
      mesh.metadata?.type === "walkable" || 
      mesh.metadata?.isInteractive === true ||
      mesh.name.toLowerCase().includes("ground") || 
      mesh.name.toLowerCase().includes("platform") ||
      mesh.name.toLowerCase().includes("hill") ||
      mesh.name.toLowerCase().includes("island")
    );
  });

    if (pickInfo?.hit && pickInfo.pickedPoint) {
      this._isGrounded = true;
      this._lastTimeGrounded = Date.now();
      
      // Snap to ground level if we are close enough
      const targetY = pickInfo.pickedPoint.y;
      const currentY = this._playerRoot.position.y;
      
      // If we are below the target (snapped up) or within a small snap range above it (snapped down)
      if (currentY < targetY || (currentY - targetY < 0.5)) {
         this._playerRoot.position.y = targetY;
         this._velocity.y = 0;
         this._isGrounded = true;
         this._lastTimeGrounded = Date.now();
      } else {
        // We are still in the air but the ray hit something (e.g. falling from higher up)
        this._isGrounded = false;
        this._velocity.y += this._gravity;
        this._playerRoot.position.y += this._velocity.y;
      }
    } else {
      this._isGrounded = false;
      this._velocity.y += this._gravity;
      this._playerRoot.position.y += this._velocity.y;
      
      // Safety net: don't fall forever in dev
      if (this._playerRoot.position.y < -50) {
        this._playerRoot.position.set(0, 5, 0);
        this._velocity.y = 0;
      }
    }
  }

  private _updateCameraRaycast(): void {
    const camera = this._scene.activeCamera;
    if (!camera || !('radius' in camera)) return;

    // Basic anti-clipping: check ray between player and camera
    const start = this._playerRoot.position.add(new Vector3(0, 1.5, 0)); // Look-at point
    const direction = camera.position.subtract(start).normalize();
    const distance = Vector3.Distance(start, camera.position);

    const ray = new Ray(start, direction, distance);
    const pickInfo = this._scene.pickWithRay(ray, (m) => m.name !== "playerBody" && m.isPickable);

    if (pickInfo?.hit && pickInfo.pickedMesh?.name !== "ground") {
        // Adjust camera radius slightly (very simplified approach)
        // In a real app we'd lerp the radius
        // (camera as any).radius = Math.max(2, pickInfo.distance - 0.5);
    }
  }

  public get isRunning(): boolean { return this._isRunning; }
  public get isGrounded(): boolean { return this._isGrounded; }
}
