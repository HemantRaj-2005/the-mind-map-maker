'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { 
  LucideCompass, 
  LucideSearch, 
  LucideHeart, 
  LucideSparkles,
  LucideGlobe, 
  LucideLock, 
  LucideTrash2, 
  LucideArrowRight,
  LucidePlus,
  LucideFolderHeart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import CommandPalette from '@/components/dashboard/command-palette';

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'all';

  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const fetchWorkspaces = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/workspaces');
      setWorkspaces(res.data.workspaces || []);
    } catch (err) {
      console.error('Fetch workspaces error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const handleFavoriteToggle = async (e: React.MouseEvent, id: string, currentlyFav: boolean) => {
    e.stopPropagation(); // Prevent card navigation
    try {
      const res = await axios.put(`/api/workspaces/${id}`, { isFavorited: !currentlyFav });
      setWorkspaces(workspaces.map(w => w.id === id ? { ...w, isFavorited: res.data.workspace.isFavorited } : w));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWorkspace = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this visual workspace permanently?')) return;
    try {
      await axios.delete(`/api/workspaces/${id}`);
      setWorkspaces(workspaces.filter(w => w.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFromTemplate = async (templateName: string, title: string) => {
    try {
      const res = await axios.post('/api/workspaces', {
        title,
        description: `Visual blueprint initialized from starter template: ${templateName}`,
        tags: [templateName, 'starter'],
        visibility: 'private',
        template: templateName
      });
      router.push(`/workspace/${res.data.workspace.slug}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter workspaces based on search query and active nav tab
  const filteredWorkspaces = workspaces.filter((ws) => {
    // 1. Tab filters
    if (activeTab === 'favorites' && !ws.isFavorited) return false;
    if (activeTab === 'archived' && !ws.isArchived) return false;

    // 2. Search query filters
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      const matchTitle = ws.title.toLowerCase().includes(q);
      const matchTags = ws.tags?.some((t: string) => t.toLowerCase().includes(q));
      return matchTitle || matchTags;
    }
    return true;
  });

  const templates = [
    { name: 'Blank Canvas', desc: 'Infinite empty grid canvas', value: 'blank', color: 'from-blue-600/30 to-indigo-600/30' },
    { name: 'AI Architecture', desc: 'AI agent workflow mapping', value: 'system-design', color: 'from-purple-600/30 to-fuchsia-600/30' },
    { name: 'Mind Map', desc: 'Structured brainstorming node layout', value: 'mindmap', color: 'from-emerald-600/30 to-teal-600/30' },
  ];

  return (
    <div className="p-8 space-y-8 font-sans text-left max-w-6xl mx-auto">
      
      {/* Search & Command Pallette Banner */}
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] pb-6 shrink-0">
        <div className="relative flex-1 max-w-md">
          <LucideSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search workspaces or tags... (Press Ctrl+K)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0d0d11] border border-white/[0.08] hover:border-white/20 focus:border-purple-500 focus:outline-none rounded-xl py-2 pl-10 pr-4 text-xs text-white"
          />
        </div>
        
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="text-xs bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.05] rounded-xl px-4 py-2 font-semibold text-purple-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
        >
          <LucideSparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
          <span>Launch Command Palette</span>
        </button>
      </div>

      {/* Starter Templates Gallery */}
      <div className="space-y-3.5">
        <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">
          Quick Start Templates
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {templates.map((tpl) => (
            <div
              key={tpl.name}
              onClick={() => handleCreateFromTemplate(tpl.value, `My ${tpl.name}`)}
              className={cn(
                "p-5 rounded-2xl bg-gradient-to-tr border border-white/[0.06] hover:border-purple-500/30 shadow-xl cursor-pointer flex flex-col justify-between group transition-all duration-300 hover:scale-[1.01] min-h-[120px] relative overflow-hidden",
                tpl.color
              )}
            >
              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">{tpl.name}</h3>
                <p className="text-[11px] text-neutral-400 mt-1 leading-normal">{tpl.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-purple-300 group-hover:gap-1.5 transition-all mt-4 self-start">
                <span>Launch Template</span>
                <LucideArrowRight className="w-3 h-3" />
              </div>
              {/* background glass shape */}
              <div className="absolute right-[-10px] bottom-[-10px] w-12 h-12 bg-white/5 rounded-full blur-md opacity-50 group-hover:scale-125 transition-transform" />
            </div>
          ))}
        </div>
      </div>

      {/* Workspaces Section */}
      <div className="space-y-5">
        <div className="flex justify-between items-center border-b border-white/[0.04] pb-3.5">
          <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">
            {activeTab === 'favorites' ? 'Favorited Workspaces' : 'Recent Workspaces'} ({filteredWorkspaces.length})
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-16 text-neutral-500 text-sm">
            Searching for workspace maps...
          </div>
        ) : filteredWorkspaces.length === 0 ? (
          <div className="text-center py-20 backdrop-blur-xl bg-white/[0.01] border border-dashed border-white/[0.08] rounded-3xl p-8 flex flex-col items-center">
            <LucideFolderHeart className="w-10 h-10 text-neutral-500 mb-3" />
            <h3 className="text-sm font-bold mb-1">No Workspaces Found</h3>
            <p className="text-xs text-neutral-400 max-w-xs leading-normal">
              {search.trim() !== '' 
                ? "No canvases matched your query. Try a different term." 
                : "Create a blank workspace or launch a template above to begin visual mapping!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredWorkspaces.map((ws) => (
              <div
                key={ws.id}
                onClick={() => router.push(`/workspace/${ws.slug}`)}
                className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/15 p-5 rounded-2xl cursor-pointer flex flex-col justify-between group transition-all duration-300 hover:scale-[1.01] shadow-xl min-h-[160px] relative overflow-hidden"
              >
                {/* Header title/star */}
                <div className="flex items-start justify-between gap-3 text-left">
                  <div className="flex flex-col overflow-hidden">
                    <h3 className="text-sm font-bold text-white truncate group-hover:text-purple-300 transition-all">{ws.title}</h3>
                    <p className="text-[10px] text-neutral-400 mt-1 leading-normal truncate max-w-[180px]">
                      {ws.description || 'Infinite Canvas Map'}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => handleFavoriteToggle(e, ws.id, ws.isFavorited)}
                    className="p-1.5 rounded-lg bg-white/[0.03] hover:bg-white/10 text-neutral-400 hover:text-amber-400 transition-all cursor-pointer"
                  >
                    <LucideHeart className={cn("w-4 h-4", ws.isFavorited ? "fill-amber-400 text-amber-400" : "")} />
                  </button>
                </div>

                {/* Tags lists */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {ws.tags?.map((t: string) => (
                    <span key={t} className="text-[8px] font-extrabold text-purple-300 bg-purple-950/40 border border-purple-500/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                      {t}
                    </span>
                  ))}
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center mt-5 border-t border-white/[0.03] pt-4.5">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-neutral-500 uppercase tracking-widest">
                    {ws.visibility === 'public' ? (
                      <>
                        <LucideGlobe className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Public Link</span>
                      </>
                    ) : (
                      <>
                        <LucideLock className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Private</span>
                      </>
                    )}
                  </div>
                  
                  <button
                    onClick={(e) => handleDeleteWorkspace(e, ws.id)}
                    className="p-1.5 rounded-lg bg-transparent hover:bg-rose-950/20 text-neutral-500 hover:text-rose-400 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                    title="Delete permanently"
                  >
                    <LucideTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Command Palette Modal */}
      <CommandPalette 
        isOpen={commandPaletteOpen} 
        setIsOpen={setCommandPaletteOpen} 
        workspaces={workspaces} 
      />

    </div>
  );
}
