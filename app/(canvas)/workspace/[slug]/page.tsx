'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useAuthStore } from '@/store/useAuthStore';
import CanvasWrapper from '@/components/canvas/canvas-wrapper';
import { 
  LucideArrowLeft, 
  LucideShare2, 
  LucideLock, 
  LucideGlobe, 
  LucideUsers, 
  LucideCompass, 
  LucideCheck,
  LucideLoader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';

export default function WorkspaceCanvasPage() {
  const params = useParams();
  const router = useRouter();
  
  const fetchWorkspaceData = useCanvasStore((state) => state.fetchWorkspaceData);
  const setReadOnly = useCanvasStore((state) => state.setReadOnly);
  const workspace = useCanvasStore((state) => state.workspace);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const setWorkspace = useCanvasStore((state) => state.setWorkspace);

  const { fetchUser, user } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const slug = params.slug as string;

  useEffect(() => {
    let active = true;

    async function init() {
      // 1. Fetch user session
      const currentUser = await fetchUser();
      
      // 2. Fetch canvas dataset
      const ws = await fetchWorkspaceData(slug, true);
      
      if (!active) return;

      if (!ws) {
        setError('Workspace not found or access denied.');
        setLoading(false);
        return;
      }
      
      // Check if user is owner to determine readOnly status
      const isOwner = currentUser && ws.owner === currentUser.id;
      const isCollaborator = currentUser && ws.collaborators?.includes(currentUser.id);
      
      setReadOnly(!isOwner && !isCollaborator);
      setLoading(false);
    }

    init();

    // Cleanup workspace state when unmounting
    return () => {
      active = false;
      setWorkspace(null);
    };
  }, [slug, fetchWorkspaceData, setReadOnly, fetchUser, setWorkspace]);

  // Copy shareable link
  const handleCopyLink = () => {
    const url = `${window.location.origin}/workspace/${slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Toggle Visibility setting
  const handleToggleVisibility = async (val: 'private' | 'public') => {
    if (isReadOnly || !workspace) return;
    try {
      const res = await axios.put(`/api/workspaces/${workspace.id}`, { visibility: val });
      setWorkspace({ ...workspace, visibility: res.data.workspace.visibility });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070709] flex flex-col items-center justify-center text-white font-sans">
        <LucideLoader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
        <p className="text-sm text-neutral-400 font-medium">Hydrating interactive canvas...</p>
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="min-h-screen bg-[#070709] flex flex-col items-center justify-center text-white font-sans px-4">
        <div className="p-8 backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] rounded-3xl max-w-sm text-center">
          <LucideLock className="w-10 h-10 text-rose-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold mb-2">Access Denied</h2>
          <p className="text-sm text-neutral-400 mb-6">{error || 'This visual workspace is private and requires permissions.'}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-5 py-2 text-xs font-bold transition-all cursor-pointer"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#09090c] relative flex flex-col">
      
      {/* Top Floating Glass Header */}
      <header className="absolute top-6 left-6 right-6 z-50 flex items-center justify-between p-3 backdrop-blur-xl bg-black/40 border border-white/[0.08] rounded-2xl shadow-2xl">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="p-2 rounded-lg bg-white/[0.02] hover:bg-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer flex items-center justify-center"
          >
            <LucideArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="flex flex-col text-left">
            <h1 className="text-sm font-bold text-white tracking-wide">{workspace.title}</h1>
            <p className="text-[10px] text-neutral-400 truncate max-w-[180px]">
              {workspace.description || 'Infinite Interactive Canvas'}
            </p>
          </div>

          <span className="w-px h-6 bg-white/10" />

          {/* Visibility Badges / Toggles */}
          {isReadOnly ? (
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 bg-white/[0.03] px-2.5 py-1 rounded-lg border border-white/[0.05]">
              {workspace.visibility === 'public' ? (
                <>
                  <LucideGlobe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Public View</span>
                </>
              ) : (
                <>
                  <LucideLock className="w-3.5 h-3.5 text-rose-400" />
                  <span>Private View</span>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleToggleVisibility('private')}
                className={cn(
                  "px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all border",
                  workspace.visibility === 'private'
                    ? "bg-purple-950/40 border-purple-500/30 text-purple-400 font-bold"
                    : "bg-transparent border-transparent text-neutral-400 hover:text-neutral-200"
                )}
              >
                <LucideLock className="w-3 h-3" />
                <span>Private</span>
              </button>
              <button
                onClick={() => handleToggleVisibility('public')}
                className={cn(
                  "px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all border",
                  workspace.visibility === 'public'
                    ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-400 font-bold"
                    : "bg-transparent border-transparent text-neutral-400 hover:text-neutral-200"
                )}
              >
                <LucideGlobe className="w-3 h-3" />
                <span>Public</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Share workspace link */}
          <button
            onClick={handleCopyLink}
            className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-1.5 px-3.5 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-purple-900/25 shrink-0"
          >
            {copied ? (
              <>
                <LucideCheck className="w-3.5 h-3.5 text-green-300" />
                <span>Copied Link</span>
              </>
            ) : (
              <>
                <LucideShare2 className="w-3.5 h-3.5" />
                <span>Share Map</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main interactive Canvas wrapper rendering React Flow */}
      <div className="flex-1 w-full h-full">
        <CanvasWrapper />
      </div>
    </div>
  );
}
