'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { LucideCompass, LucideArrowRight, LucideCpu, LucideNetwork, LucideGlobe } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const router = useRouter();
  const { fetchUser } = useAuthStore();

  useEffect(() => {
    fetchUser().then((user) => {
      if (user) {
        router.push('/dashboard');
      }
    });
  }, [fetchUser, router]);

  return (
    <div className="relative min-h-screen bg-[#070709] text-white overflow-hidden font-sans flex flex-col justify-between">
      {/* Background neon glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-purple-900/20 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-900/20 blur-[130px] pointer-events-none" />

      {/* Header bar */}
      <header className="px-8 py-6 z-10 max-w-6xl w-full mx-auto flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center">
            <LucideCompass className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-widest text-white uppercase">
            InfinityCanvas
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" className="text-xs font-bold text-neutral-400 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link 
            href="/signup" 
            className="text-xs font-bold bg-white/[0.04] hover:bg-white/10 text-white rounded-xl py-2 px-4 border border-white/[0.08] transition-all"
          >
            Create Account
          </Link>
        </div>
      </header>

      {/* Hero section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-4xl mx-auto z-10 py-12 shrink-0">
        
        {/* Animated tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/40 border border-purple-500/25 text-[10px] font-bold text-purple-300 uppercase tracking-widest mb-6 animate-pulse">
          <LucideSparkles className="w-3.5 h-3.5 text-pink-400" />
          <span>Interactive Infinite Workspace Builder</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-b from-white via-neutral-100 to-neutral-500 bg-clip-text text-transparent leading-none">
          Visual Workspace For AI Agents, Flowcharts & Mindmaps
        </h1>

        <p className="text-sm md:text-base text-neutral-400 mt-6 max-w-xl leading-relaxed">
          Create, edit, organize, save, and share highly complex technical blueprints, learning roadmaps, AI agent pipelines, and system architectures on an infinite interactive canvas.
        </p>

        {/* Call to action */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center">
          <Link
            href="/signup"
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 px-8 rounded-xl text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-purple-950/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Launch InfinityCanvas</span>
            <LucideArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.06] text-white font-bold py-3 px-8 rounded-xl text-xs tracking-wider uppercase transition-all cursor-pointer"
          >
            Sign In Existing Session
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-5xl w-full text-left">
          <div className="backdrop-blur-xl bg-white/[0.01] border border-white/[0.05] p-5 rounded-2xl">
            <LucideNetwork className="w-6 h-6 text-purple-400 mb-3" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-200">React Flow Engine</h3>
            <p className="text-[11px] text-neutral-400 mt-1 leading-normal">
              Performant, resizable flowchart shape nodes, customizable colors, and smooth animated connection edges.
            </p>
          </div>
          <div className="backdrop-blur-xl bg-white/[0.01] border border-white/[0.05] p-5 rounded-2xl">
            <LucideCpu className="w-6 h-6 text-pink-400 mb-3" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-200">AI Agent Workflows</h3>
            <p className="text-[11px] text-neutral-400 mt-1 leading-normal">
              Modular templates designed to document multi-agent LLM systems, prompts, and pipeline sequences.
            </p>
          </div>
          <div className="backdrop-blur-xl bg-white/[0.01] border border-white/[0.05] p-5 rounded-2xl">
            <LucideGlobe className="w-6 h-6 text-blue-400 mb-3" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-200">Public Sharing</h3>
            <p className="text-[11px] text-neutral-400 mt-1 leading-normal">
              Slug-based public sharing URLs. Shared canvases can accept public comments and visual design suggestions.
            </p>
          </div>
        </div>
      </main>

      {/* Footer bar */}
      <footer className="px-8 py-6 z-10 border-t border-white/[0.03] text-center text-xs text-neutral-500 shrink-0 max-w-6xl w-full mx-auto">
        &copy; {new Date().getFullYear()} InfinityCanvas Inc. Built with Next.js 15, Zustand, React Flow, and Mongoose.
      </footer>
    </div>
  );
}
export const LucideSparkles = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
);
