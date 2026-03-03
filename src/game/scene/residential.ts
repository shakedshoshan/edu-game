import { Scene, TransformNode, MeshBuilder, Color3, PhysicsAggregate, PhysicsShapeType, ShadowGenerator, Vector3 } from '@babylonjs/core';
import { createToonMat } from './materials';

export const buildPlayerHome = (scene: Scene, shadowGenerator: ShadowGenerator, grassMat: any) => {
  const homeNode = new TransformNode('homeNode', scene);
  homeNode.position.set(-25, 5, -20); // Elevated
  
  const homeHill = MeshBuilder.CreateSphere('homeHill', { diameter: 30, segments: 16 }, scene);
  homeHill.position.y = -10;
  homeHill.parent = homeNode;
  homeHill.material = grassMat;
  homeHill.metadata = { type: 'walkable' };
  new PhysicsAggregate(homeHill, PhysicsShapeType.SPHERE, { mass: 0 }, scene);

  const house = MeshBuilder.CreateBox('playerHouse', { width: 8, height: 6, depth: 8 }, scene);
  house.position.y = 3;
  house.parent = homeNode;
  const houseMat = createToonMat('houseMat', new Color3(0.1, 0.4, 0.9), scene); // Electric Blue
  house.material = houseMat;
  shadowGenerator.addShadowCaster(house);
  new PhysicsAggregate(house, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Chunky roof
  const houseRoof = MeshBuilder.CreateCylinder('houseRoof', { diameter: 12, height: 10, tessellation: 4 }, scene);
  houseRoof.position.y = 6;
  houseRoof.rotation.x = Math.PI / 2;
  houseRoof.rotation.y = Math.PI / 4;
  houseRoof.parent = homeNode;
  houseRoof.material = createToonMat('roofMat', new Color3(0.2, 0.2, 0.2), scene);
  shadowGenerator.addShadowCaster(houseRoof);

  // Door
  const door = MeshBuilder.CreateBox('door', { width: 1.5, height: 3, depth: 0.2 }, scene);
  door.position.set(0, 1.5, -4.1); // Front of the house
  door.parent = homeNode;
  const doorMat = createToonMat('doorMat', new Color3(0.4, 0.2, 0.1), scene);
  door.material = doorMat;
  door.metadata = { isInteractive: true, type: 'door', prompt: 'Press [E] to Enter Home' };

  // Plot Border
  const borderPoints = [];
  for(let i=0; i<=32; i++) {
    const a = (i/32) * Math.PI * 2;
    borderPoints.push(new Vector3(Math.cos(a)*14, 0.5, Math.sin(a)*14));
  }
  const plotBorder = MeshBuilder.CreateLines('plotBorder', { points: borderPoints }, scene);
  plotBorder.parent = homeNode;
  plotBorder.color = new Color3(0.2, 1.0, 0.5); // Glowing Green
  plotBorder.alpha = 0.6;

  return { homeNode, house };
};
