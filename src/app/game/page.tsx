'use client';

import { useSearchParams } from 'next/navigation';
import { GameScene } from '@/components/game/GameScene';

export default function GamePage() {
  const searchParams = useSearchParams();
  const userId = searchParams?.get('user_id');
  const courseId = searchParams?.get('course_id');
  const name = searchParams?.get('name');

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900">
      {/* 3D Game Container */}
      <div className="w-full h-screen">
        <GameScene userId={userId || undefined} name={name || undefined} />
      </div>

      {/* Info Panel (Optional footer or sidebar) */}
      <div className="absolute bottom-4 right-4 z-10 bg-slate-800/80 p-4 rounded-lg text-white border border-slate-700 pointer-events-none">
        <h3 className="text-sm font-bold uppercase text-slate-400">Course Connection</h3>
        <p className="text-lg font-mono text-indigo-400">{courseId || 'No Course ID'}</p>
      </div>
    </div>
  );
}
