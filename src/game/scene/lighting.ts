import { Scene, Vector3, HemisphericLight, DirectionalLight, ShadowGenerator, Color3, Color4 } from '@babylonjs/core';

export const setupLightingAndEnvironment = (scene: Scene) => {
  // Atmospheric Fog (Deep Purple/Blue tint)
  scene.clearColor = new Color4(0.3, 0.2, 0.5, 1.0); // Dreamy sky background
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogColor = new Color3(0.3, 0.2, 0.5);
  scene.fogDensity = 0.003;

  // Stylized Lighting
  const hemiLight = new HemisphericLight('HemiLight', new Vector3(0, 1, 0), scene);
  hemiLight.intensity = 0.6;
  hemiLight.groundColor = new Color3(0.1, 0.1, 0.2);

  const dirLight = new DirectionalLight('DirLight', new Vector3(-1, -2, -1), scene);
  dirLight.position = new Vector3(40, 60, 40);
  dirLight.intensity = 1.8;
  dirLight.diffuse = new Color3(1.0, 0.9, 0.7); // Sunset orange hint
  
  const shadowGenerator = new ShadowGenerator(2048, dirLight);
  shadowGenerator.useBlurExponentialShadowMap = true;
  shadowGenerator.blurKernel = 32;

  return { hemiLight, dirLight, shadowGenerator };
};
