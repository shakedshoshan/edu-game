import { Scene, Vector3, MeshBuilder, Color3, PhysicsAggregate, PhysicsShapeType, Color4 } from '@babylonjs/core';
import { PlayerController } from '@/game/controller';
import { UIOverlay } from '@/game/ui';
import { InteractionManager } from '@/game/interaction';
import { createToonMat } from './materials';
import { buildPlayer, setupLightingAndEnvironment, setupPostProcessing } from './index';

export const buildHouseScene = async (scene: Scene) => {
  scene.clearColor = new Color4(0.05, 0.05, 0.1, 1.0);
  const { shadowGenerator } = setupLightingAndEnvironment(scene);

  // Room geometry
  const room = MeshBuilder.CreateBox('houseRoom', { width: 15, height: 8, depth: 15 }, scene);
  room.position.y = 4;
  room.flipFaces(true);
  room.material = createToonMat('roomMat', new Color3(0.2, 0.3, 0.5), scene);
  new PhysicsAggregate(room, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Floor
  const floor = MeshBuilder.CreateGround('houseFloor', { width: 15, height: 15 }, scene);
  floor.material = createToonMat('floorMat', new Color3(0.5, 0.4, 0.3), scene);
  floor.metadata = { type: 'walkable' };
  new PhysicsAggregate(floor, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Exit Door
  const door = MeshBuilder.CreateBox('exitDoor', { width: 2, height: 4, depth: 0.2 }, scene);
  door.position.set(0, 2, -7.4);
  door.material = createToonMat('doorMat', new Color3(0.8, 0.3, 0.2), scene);
  door.metadata = { isInteractive: true, type: 'door_exit', prompt: 'Press [E] to Exit Home' };

  // Bed (Furniture)
  const bed = MeshBuilder.CreateBox('bed', { width: 3, height: 1, depth: 5 }, scene);
  bed.position.set(-4, 0.5, 4);
  bed.material = createToonMat('bedMat', new Color3(0.8, 0.1, 0.1), scene);
  new PhysicsAggregate(bed, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Player Setup
  const { playerRoot, camera } = buildPlayer(scene, shadowGenerator);
  playerRoot.position.set(0, 2, -3); // Spawn near door
  
  setupPostProcessing(scene, camera);

  const ui = new UIOverlay();
  const controller = new PlayerController(scene, playerRoot);
  const interactions = new InteractionManager(scene, playerRoot, ui);

  return { playerRoot, ui, controller, interactions };
};
