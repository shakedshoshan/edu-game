import { Scene, TransformNode, MeshBuilder, Color3, ShadowGenerator, FollowCamera, Vector3 } from '@babylonjs/core';
import { createToonMat } from './materials';

export const buildPlayer = (scene: Scene, shadowGenerator: ShadowGenerator) => {
  const playerRoot = new TransformNode('playerRoot', scene);
  playerRoot.position.set(0, 2, -15);
  
  const playerBody = MeshBuilder.CreateCapsule('playerBody', { radius: 0.6, height: 2 }, scene);
  playerBody.parent = playerRoot;
  playerBody.position.y = 1;
  playerBody.isPickable = false;
  const playerMat = createToonMat('playerMat', new Color3(0.2, 0.5, 1.0), scene);
  playerBody.material = playerMat;
  shadowGenerator.addShadowCaster(playerBody);

  // Camera
  const camera = new FollowCamera('FollowCam', new Vector3(0, 10, -10), scene);
  camera.lockedTarget = playerBody;
  camera.radius = 14;
  camera.heightOffset = 6;
  camera.rotationOffset = 180;
  camera.cameraAcceleration = 0.05;
  camera.maxCameraSpeed = 20;
  scene.activeCamera = camera;

  return { playerRoot, playerBody, camera };
};
