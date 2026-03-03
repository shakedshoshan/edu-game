import { Scene, TransformNode, MeshBuilder, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Vector3, ShadowGenerator, Mesh, ParticleSystem, Texture, Color4, PointLight } from '@babylonjs/core';
import { createToonMat } from './materials';

export const buildPortalHub = (scene: Scene, shadowGenerator: ShadowGenerator) => {
  const portalHub = new TransformNode('portalHub', scene);
      
  const hubPlatform = MeshBuilder.CreateCylinder('hubPlatform', { diameter: 20, height: 1, tessellation: 16 }, scene);
  hubPlatform.position.y = 0.5;
  hubPlatform.parent = portalHub;
  hubPlatform.receiveShadows = true;
  hubPlatform.metadata = { type: 'walkable' };
  const stoneMat = new StandardMaterial('stoneMat', scene);
  stoneMat.diffuseColor = new Color3(0.7, 0.7, 0.8);
  stoneMat.emissiveColor = new Color3(0.1, 0.1, 0.2); // Glowing stone base
  hubPlatform.material = stoneMat;
  new PhysicsAggregate(hubPlatform, PhysicsShapeType.CYLINDER, { mass: 0 }, scene);

  // Portals
  const courses = ['Math', 'History', 'Physics'];
  const portalLights: PointLight[] = [];
  const portals: Mesh[] = [];

  courses.forEach((course, i) => {
    const angle = (i / courses.length) * Math.PI * 2;
    const radius = 7;
    
    // Chunky portal frame
    const portalFrame = MeshBuilder.CreateTorus(`portalFrame_${i}`, { diameter: 4, thickness: 1, tessellation: 16 }, scene);
    portalFrame.position.set(Math.cos(angle) * radius, 3, Math.sin(angle) * radius);
    portalFrame.lookAt(new Vector3(0, 3, 0));
    portalFrame.parent = portalHub;
    
    const frameMat = createToonMat(`frameMat_${i}`, new Color3(0.2, 0.2, 0.3), scene);
    portalFrame.material = frameMat;
    shadowGenerator.addShadowCaster(portalFrame);
    
    // Swirling vortex particles
    const particleSys = new ParticleSystem(`particles_${i}`, 300, scene);
    particleSys.particleTexture = new Texture("https://playground.babylonjs.com/textures/flare.png", scene);
    particleSys.emitter = portalFrame;
    
    particleSys.minEmitBox = new Vector3(-1, -1, -0.2);
    particleSys.maxEmitBox = new Vector3(1, 1, 0.2);
    
    const color = i === 0 ? new Color4(0.2, 0.8, 1.0, 1) : i === 1 ? new Color4(1.0, 0.5, 0.2, 1) : new Color4(0.8, 0.2, 1.0, 1);
    particleSys.color1 = color;
    particleSys.color2 = new Color4(color.r, color.g, color.b, 0.5);
    particleSys.colorDead = new Color4(0, 0, 0, 0);
    
    particleSys.minSize = 0.2;
    particleSys.maxSize = 0.6;
    particleSys.minLifeTime = 0.5;
    particleSys.maxLifeTime = 1.5;
    particleSys.emitRate = 150;
    
    particleSys.minAngularSpeed = -Math.PI * 2;
    particleSys.maxAngularSpeed = Math.PI * 2;
    particleSys.minEmitPower = 1;
    particleSys.maxEmitPower = 3;
    particleSys.updateSpeed = 0.01;
    
    particleSys.start();

    // Portal Light (Pulse effect later)
    const pLight = new PointLight(`portalLight_${i}`, portalFrame.position, scene);
    pLight.diffuse = new Color3(color.r, color.g, color.b);
    pLight.intensity = 0.8;
    pLight.range = 10;
    portalLights.push(pLight);

    // Interactive bounding box
    const portalBox = MeshBuilder.CreateBox(`portalBox_${i}`, { width: 4, height: 5, depth: 2 }, scene);
    portalBox.position.copyFrom(portalFrame.position);
    portalBox.isVisible = false;
    portalBox.metadata = { 
      isInteractive: true, 
      type: 'portal', 
      courseName: course,
      prompt: `Enter ${course} Course`
    };
    portals.push(portalBox);
  });

  return { portalHub, portals, portalLights };
};
