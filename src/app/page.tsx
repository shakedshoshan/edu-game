import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 font-sans text-white">
      <main className="flex w-full max-w-4xl flex-col items-center justify-center py-20 px-8 text-center">
        <div className="mb-12">
          <h1 className="text-6xl font-black tracking-tighter mb-4 bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent uppercase">
            Edu-Game MVP
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            LTI 1.3 Handshake & 3D Babylon.js Engine Integration for ORT Moodle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl mb-16">
          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl text-left hover:border-indigo-500/50 transition-all group">
            <h3 className="text-lg font-bold text-indigo-400 mb-2 uppercase tracking-widest">Dev Launch</h3>
            <p className="text-slate-500 mb-6 text-sm">
              Launch the game directly in development mode without an LTI handshake.
            </p>
            <Link
              href="/game?user_id=dev_user&name=Development_Player"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-8 text-sm font-bold text-white transition-all hover:bg-indigo-500 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/20"
            >
              Start Game Scene
            </Link>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl text-left hover:border-cyan-500/50 transition-all">
            <h3 className="text-lg font-bold text-cyan-400 mb-2 uppercase tracking-widest">LTI 1.3 Route</h3>
            <p className="text-slate-500 mb-6 text-sm">
              The entry point for Moodle launches. Requires valid OIDC parameters.
            </p>
            <div className="text-xs font-mono bg-black/40 p-3 rounded-lg text-slate-400 border border-slate-800">
              /api/lti/login
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-600 text-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          Babylon.js Engine Ready
        </div>
      </main>
    </div>
  );
}
