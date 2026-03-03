import { Scene, Color3 } from '@babylonjs/core';
import { CellMaterial } from '@babylonjs/materials/cell/cellMaterial';

export const createToonMat = (name: string, color: Color3, scene: Scene): CellMaterial => {
  const mat = new CellMaterial(name, scene);
  mat.diffuseColor = color;
  mat.computeHighLevel = true;
  return mat;
};
