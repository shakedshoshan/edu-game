import { Scene, DefaultRenderingPipeline, Camera } from '@babylonjs/core';

export const setupPostProcessing = (scene: Scene, camera: Camera) => {
  // Post-Processing: Bloom
  const pipeline = new DefaultRenderingPipeline("defaultPipeline", true, scene, [camera]);
  pipeline.bloomEnabled = true;
  pipeline.bloomThreshold = 0.6;
  pipeline.bloomWeight = 1.0;
  pipeline.bloomKernel = 64;
  pipeline.bloomScale = 0.5;

  return pipeline;
};
