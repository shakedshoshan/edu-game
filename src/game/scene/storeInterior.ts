import { Scene, Vector3, MeshBuilder, Color3, PhysicsAggregate, PhysicsShapeType, TransformNode, PointLight, Color4 } from '@babylonjs/core';
import { PlayerController } from '@/game/controller';
import { UIOverlay } from '@/game/ui';
import { InteractionManager } from '@/game/interaction';
import { GameManager, GameLocation } from '@/game/state';
import { createToonMat } from './materials';
import { buildPlayer, setupLightingAndEnvironment, setupPostProcessing } from './index';

export const buildStoreScene = async (scene: Scene) => {
  // Lighting & Atmosphere (Warmer for indoor)
  scene.clearColor = new Color4(0.1, 0.1, 0.1, 1.0);
  const { shadowGenerator } = setupLightingAndEnvironment(scene);

  // Room geometry
  const room = MeshBuilder.CreateBox('storeRoom', { width: 20, height: 10, depth: 20 }, scene);
  room.position.y = 5;
  // Flip normals so we see the inside
  room.flipFaces(true);
  room.material = createToonMat('roomMat', new Color3(0.8, 0.5, 0.2), scene);
  new PhysicsAggregate(room, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Floor
  const floor = MeshBuilder.CreateGround('storeFloor', { width: 20, height: 20 }, scene);
  floor.material = createToonMat('floorMat', new Color3(0.3, 0.2, 0.1), scene);
  floor.metadata = { type: 'walkable' };
  new PhysicsAggregate(floor, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Exit Door
  const door = MeshBuilder.CreateBox('exitDoor', { width: 2, height: 4, depth: 0.2 }, scene);
  door.position.set(0, 2, -9.9);
  door.material = createToonMat('doorMat', new Color3(0.2, 0.8, 0.3), scene);
  door.metadata = { isInteractive: true, type: 'door_exit', prompt: 'Press [E] to Exit Store' };

  // Counter
  const counter = MeshBuilder.CreateBox('counter', { width: 8, height: 2, depth: 2 }, scene);
  counter.position.set(0, 1, 5);
  counter.material = createToonMat('counterMat', new Color3(0.4, 0.2, 0.1), scene);
  new PhysicsAggregate(counter, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // NPC
  const npc = MeshBuilder.CreateCapsule('shopNPC', { radius: 0.8, height: 2.5 }, scene);
  npc.position.set(0, 2.5, 7);
  npc.material = createToonMat('npcMat', new Color3(1, 0.8, 0.6), scene);
  npc.metadata = { isInteractive: true, type: 'npc', subType: 'shop', prompt: 'Buy Items' };

  // Player Setup
  const { playerRoot, camera } = buildPlayer(scene, shadowGenerator);
  playerRoot.position.set(0, 2, -5); // Spawn near door
  
  setupPostProcessing(scene, camera);

  // Game Systems
  const ui = new UIOverlay();
  const controller = new PlayerController(scene, playerRoot);
  const interactions = new InteractionManager(scene, playerRoot, ui);

  // Custom interaction for exit door
  scene.onBeforeRenderObservable.add(() => {
    if (door.metadata.isInteractive && controller.isGrounded) {
       // We let InteractionManager handle 'E' press, but we need to intercept 'door_exit'
    }
  });

  return { playerRoot, ui, controller, interactions };
};
