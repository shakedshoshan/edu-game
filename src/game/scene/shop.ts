import { Scene, TransformNode, MeshBuilder, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, ShadowGenerator } from '@babylonjs/core';
import { createToonMat } from './materials';

export const buildShop = (scene: Scene, shadowGenerator: ShadowGenerator) => {
  const shopNode = new TransformNode('shopNode', scene);
  shopNode.position.set(25, 0, 10);
  shopNode.rotation.y = -Math.PI / 6;
  
  const shopBuilding = MeshBuilder.CreateBox('shopBuilding', { width: 10, height: 8, depth: 8 }, scene);
  shopBuilding.position.y = 4;
  shopBuilding.parent = shopNode;
  // Canted / Tilted style
  shopBuilding.rotation.z = 0.05;
  const shopMat = createToonMat('shopMat', new Color3(0.9, 0.3, 0.1), scene); // Sunset Orange
  shopBuilding.material = shopMat;
  shadowGenerator.addShadowCaster(shopBuilding);
  new PhysicsAggregate(shopBuilding, PhysicsShapeType.BOX, { mass: 0 }, scene);

  // Chunky Roof
  const roof = MeshBuilder.CreateCylinder('roof', { diameter: 12, height: 10, tessellation: 4 }, scene);
  roof.position.y = 8;
  roof.rotation.x = Math.PI / 2;
  roof.rotation.y = Math.PI / 4;
  roof.parent = shopNode;
  roof.material = createToonMat('roofMat', new Color3(0.2, 0.2, 0.2), scene);
  shadowGenerator.addShadowCaster(roof);

  // Glowing Coin above shop
  const coin = MeshBuilder.CreateCylinder('coin', { diameter: 3, height: 0.5, tessellation: 16 }, scene);
  coin.position.y = 13;
  coin.rotation.z = Math.PI / 2;
  coin.parent = shopNode;
  const coinMat = new StandardMaterial('coinMat', scene);
  coinMat.emissiveColor = new Color3(1, 0.8, 0); // Gold
  coinMat.diffuseColor = new Color3(1, 0.8, 0);
  coin.material = coinMat;
  
  scene.onBeforeRenderObservable.add(() => {
    coin.rotation.x += 0.03;
  });

  // Shop Counter / Collider
  const counter = MeshBuilder.CreateBox('counter', { width: 6, height: 2, depth: 2 }, scene);
  counter.position.set(0, 1, -5);
  counter.parent = shopNode;
  counter.material = createToonMat('counterMat', new Color3(0.4, 0.2, 0.1), scene);
  counter.metadata = { type: 'walkable' };
  new PhysicsAggregate(counter, PhysicsShapeType.BOX, { mass: 0 }, scene);

  const npc = MeshBuilder.CreateCapsule('shopNPC', { radius: 0.8, height: 2.5 }, scene);
  npc.position.set(0, 2.5, -3);
  npc.parent = shopNode;
  npc.material = createToonMat('npcMat', new Color3(1, 0.8, 0.6), scene);
  npc.metadata = { isInteractive: true, type: 'npc', subType: 'shop', prompt: 'Talk to Shopkeeper' };

  return { shopNode, shopBuilding, npc };
};
