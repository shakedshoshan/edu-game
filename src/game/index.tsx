// Base game component for Edu-Game
export const GameEngine = () => {
  return (
    <div className="bg-slate-800 p-8 rounded-xl shadow-2xl text-white">
      <h2 className="text-2xl font-bold mb-4">Edu-Game Engine Ready</h2>
      <p>This is where the game logic and canvas will live.</p>
      <div className="mt-4 p-4 bg-slate-700 rounded-md">
        <p className="font-mono">await initGameScene();</p>
      </div>
    </div>
  );
};

export const ScoreTracker = ({ score }: { score: number }) => {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-bold uppercase text-gray-500">Current Score</span>
      <span className="text-2xl font-black text-indigo-600">{score}</span>
    </div>
  );
};
