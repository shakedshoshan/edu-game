import { Scene } from '@babylonjs/core';
import { PlayerController } from '@/game/controller';
import { UIOverlay } from '@/game/ui';
import { InteractionManager } from '@/game/interaction';
import { 
  setupLightingAndEnvironment, 
  buildEnvironment, 
  buildPortalHub, 
  buildShop, 
  buildPlayerHome, 
  buildPlayer, 
  setupPostProcessing 
} from '@/game/scene';

export const buildLobbyScene = async (scene: Scene) => {
  // 3. Lighting & Atmosphere
  const { shadowGenerator } = setupLightingAndEnvironment(scene);

  // 4. Environmental Geometry
  const { grassMat } = buildEnvironment(scene);

  // 5. Central Landmark - Portal Hub
  const { portals, portalLights } = buildPortalHub(scene, shadowGenerator);

  // 6. The Shop
  buildShop(scene, shadowGenerator);

  // 7. The Player Home
  buildPlayerHome(scene, shadowGenerator, grassMat);

  // 8. Player Setup
  const { playerRoot, camera } = buildPlayer(scene, shadowGenerator);

  // 9. Post-Processing
  setupPostProcessing(scene, camera);

  // 10. Interactive Shaders logic (Pulse effect on portal approach)
  scene.onBeforeRenderObservable.add(() => {
    if (playerRoot) {
      portals.forEach((portal, i) => {
        const dist = playerRoot.position.subtract(portal.position).length();
        if (dist < 12) {
          const pulse = Math.sin(performance.now() * 0.005) * 0.5 + 0.5;
          portalLights[i].intensity = 0.8 + (1 - dist/12) * 1.5 + pulse * 0.8;
        } else {
          portalLights[i].intensity = 0.8;
        }
      });
    }
  });

  // 11. Initialize Game Systems
  const ui = new UIOverlay();
  const controller = new PlayerController(scene, playerRoot);
  const interactions = new InteractionManager(scene, playerRoot, ui);

  return { playerRoot, ui, controller, interactions };
};
