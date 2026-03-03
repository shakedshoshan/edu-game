import { Scene, MeshBuilder, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Vector3 } from '@babylonjs/core';
import { createToonMat } from './materials';

export const buildEnvironment = (scene: Scene) => {
  // Environmental Geometry - Floating Island Terrain
  const islandBase = MeshBuilder.CreateCylinder('islandBase', { diameterTop: 120, diameterBottom: 80, height: 20, tessellation: 24 }, scene);
  islandBase.position.y = -10;
  islandBase.isPickable = true;
  islandBase.receiveShadows = true;
  islandBase.metadata = { type: 'walkable' };
  
  const grassMat = createToonMat('grassMat', new Color3(0.2, 0.8, 0.3), scene); // Vibrant Green
  islandBase.material = grassMat;
  new PhysicsAggregate(islandBase, PhysicsShapeType.CYLINDER, { mass: 0 }, scene);

  // Water Feature
  const pond = MeshBuilder.CreateCylinder('pond', { diameter: 30, height: 0.5 }, scene);
  pond.position.set(-20, 0.2, 20);
  const waterMat = new StandardMaterial('waterMat', scene);
  waterMat.diffuseColor = new Color3(0.1, 0.8, 0.9); // Turquoise
  waterMat.alpha = 0.8;
  waterMat.specularColor = new Color3(1, 1, 1);
  pond.material = waterMat;

  // Foam ring around pond
  const foam = MeshBuilder.CreateTorus('foam', { diameter: 30, thickness: 0.6, tessellation: 32 }, scene);
  foam.position.set(-20, 0.3, 20);
  foam.scaling.y = 0.2;
  const foamMat = new StandardMaterial('foamMat', scene);
  foamMat.diffuseColor = new Color3(1, 1, 1);
  foamMat.emissiveColor = new Color3(0.8, 0.8, 0.8);
  foam.material = foamMat;

  // Distant Mountains (LOD simplified)
  const mtnMat = createToonMat('mtnMat', new Color3(0.3, 0.2, 0.4), scene); // Deep Purple
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.3;
    const dist = 140;
    const mtn = MeshBuilder.CreateCylinder(`mtn_${i}`, { diameterTop: 0, diameterBottom: 60 + Math.random()*40, height: 40 + Math.random()*40, tessellation: 6 }, scene);
    mtn.position.set(Math.cos(angle) * dist, 10, Math.sin(angle) * dist);
    mtn.material = mtnMat;
  }

  return { islandBase, grassMat };
};
