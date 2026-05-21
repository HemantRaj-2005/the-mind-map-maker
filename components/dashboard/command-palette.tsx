'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LucideSearch, LucideSparkles, LucideCompass } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CommandPalette({ isOpen, setIsOpen, workspaces }: { 
  isOpen: boolean; 
  setIsOpen: (val: boolean) => void;
  workspaces: any[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  // Handle Ctrl + K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const filteredWorkspaces = query.trim() === ''
    ? workspaces.slice(0, 5)
    : workspaces.filter((ws) => 
        ws.title.toLowerCase().includes(query.toLowerCase()) || 
        ws.tags.some((t: string) => t.toLowerCase().includes(query.toLowerCase()))
      );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="w-full max-w-lg backdrop-blur-xl bg-[#0d0d11]/95 border border-white/[0.08] rounded-3xl overflow-hidden shadow-2xl flex flex-col font-sans text-white animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.05]">
          <LucideSearch className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            type="text"
            placeholder="Search workspaces or tags... (Ctrl+K to toggle)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-0 outline-none text-sm text-white placeholder-neutral-500"
            autoFocus
          />
          <button 
            onClick={() => setIsOpen(false)}
            className="text-[10px] font-bold text-neutral-400 hover:text-white bg-white/[0.05] border border-white/[0.08] px-2 py-1 rounded-lg cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results Body */}
        <div className="p-3 max-h-[300px] overflow-y-auto">
          <div className="text-[10px] font-bold text-neutral-500 tracking-wider uppercase px-3 py-1.5 text-left">
            Workspaces ({filteredWorkspaces.length})
          </div>
          
          {filteredWorkspaces.length === 0 ? (
            <div className="text-center py-8 text-xs text-neutral-500">
              No matching workspaces found.
            </div>
          ) : (
            <div className="space-y-1">
              {filteredWorkspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setIsOpen(false);
                    router.push(`/workspace/${ws.slug}`);
                  }}
                  className="w-full text-left p-3 rounded-2xl hover:bg-purple-600/10 hover:border-purple-500/20 border border-transparent flex items-center justify-between group transition-all duration-150 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform shrink-0">
                      <LucideCompass className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-neutral-200 group-hover:text-white">{ws.title}</span>
                      <span className="text-[10px] text-neutral-500 truncate max-w-[240px]">{ws.description || 'Interactive Canvas'}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-1.5">
                    {ws.tags?.map((t: string) => (
                      <span key={t} className="text-[8px] font-bold text-purple-300 bg-purple-950/40 border border-purple-500/20 px-1.5 py-0.5 rounded-md">
                        {t}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic tips footer */}
        <div className="px-5 py-3 border-t border-white/[0.04] bg-black/25 flex items-center gap-2 text-[10px] text-neutral-400">
          <LucideSparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>Tip: Filter by typing specific tag names like 'system' or 'roadmap'.</span>
        </div>
      </div>
    </div>
  );
}
