import React, { useEffect, useRef } from 'react';
import { Engine, Scene, Vector3, HavokPlugin } from '@babylonjs/core';
import '@babylonjs/loaders'; 
import HavokPhysics from '@babylonjs/havok';
import { GameManager, GameLocation } from '@/game/state';
import { buildLobbyScene, buildStoreScene, buildHouseScene } from '@/game/scene';

interface GameSceneProps {
  userId?: string;
  name?: string;
}

export const GameScene: React.FC<GameSceneProps> = ({ userId, name }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const sceneRef = useRef<Scene | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    let isMounted = true;
    let unsubscribe: () => void;

    const initEngine = async () => {
      const engine = new Engine(canvasRef.current, true);
      engineRef.current = engine;

      let havokInstance: any = null;
      try {
        havokInstance = await HavokPhysics();
      } catch (err) {
        console.error('Failed to initialize Havok Physics:', err);
      }

      if (!isMounted) return;

      // Start global render loop
      engine.runRenderLoop(() => {
        if (isMounted && sceneRef.current) {
          sceneRef.current.render();
        }
      });

      // Listen for location changes
      unsubscribe = GameManager.getInstance().subscribe(async (state) => {
        if (!isMounted || !canvasRef.current) return;

        // Build new scene
        const newScene = new Scene(engine);
        
        // IMPORTANT: Attach control to the new scene so it receives keyboard/mouse input
        newScene.attachControl(true);

        if (havokInstance) {
          // Create a FRESH plugin instance for the new scene to avoid 'floatingOrigin' errors
          const hk = new HavokPlugin(true, havokInstance);
          newScene.enablePhysics(new Vector3(0, -9.81, 0), hk);
        }

        switch (state.currentLocation) {
          case GameLocation.STORE_INTERIOR:
            await buildStoreScene(newScene);
            break;
          case GameLocation.HOUSE_INTERIOR:
            await buildHouseScene(newScene);
            break;
          case GameLocation.LOBBY:
          default:
            await buildLobbyScene(newScene);
            break;
        }

        if (!isMounted) {
          newScene.dispose();
          return;
        }

        // Swap scenes
        const oldScene = sceneRef.current;
        sceneRef.current = newScene;

        // Cleanup old scene
        if (oldScene) {
          // Detach control from old scene before disposing
          oldScene.detachControl();
          
          // Delay disposal slightly to ensure seamless transition
          setTimeout(() => {
            if (isMounted) oldScene.dispose();
          }, 100);
        }
      });
    };

    initEngine();

    const handleCanvasClick = () => {
      canvasRef.current?.focus();
      // Request pointer lock for mouse-controlled vision
      canvasRef.current?.requestPointerLock();
    };
    canvasRef.current?.addEventListener('click', handleCanvasClick);

    const handleResize = () => engineRef.current?.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
      canvasRef.current?.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('resize', handleResize);
      engineRef.current?.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <canvas ref={canvasRef} className="w-full h-full outline-none touch-none" />
    </div>
  );
};
