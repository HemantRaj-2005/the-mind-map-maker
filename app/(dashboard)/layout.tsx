'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import Sidebar from '@/components/dashboard/sidebar';
import { LucideLoader2 } from 'lucide-react';
import axios from 'axios';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { fetchUser, isAuthenticated, isLoading } = useAuthStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [template, setTemplate] = useState('blank');
  const [tags, setTags] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'public'>('private');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchUser().then((user) => {
      if (!user) {
        router.push('/login');
      }
    });
  }, [fetchUser, router]);

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);

    try {
      const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
      const res = await axios.post('/api/workspaces', {
        title: title.trim(),
        description: desc.trim(),
        tags: tagList,
        visibility,
        template,
      });

      setModalOpen(false);
      setTitle('');
      setDesc('');
      setTags('');
      setTemplate('blank');
      
      // Redirect to the newly created workspace dynamic URL slug!
      router.push(`/workspace/${res.data.workspace.slug}`);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070709] flex flex-col items-center justify-center text-white font-sans">
        <LucideLoader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
        <p className="text-sm text-neutral-400 font-medium">Authorizing dashboard session...</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="w-screen h-screen overflow-hidden flex bg-[#09090c] text-white">
      {/* Sidebar Nav */}
      <Sidebar onCreateClick={() => setModalOpen(true)} />

      {/* Main dashboard body content */}
      <main className="flex-1 overflow-y-auto relative h-full">
        {children}
      </main>

      {/* Modern Glass Create Workspace Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <form 
            onSubmit={handleCreateWorkspace}
            className="w-full max-w-md backdrop-blur-xl bg-[#0d0d11]/95 border border-white/[0.08] rounded-3xl p-8 shadow-2xl relative text-left"
          >
            <h2 className="text-xl font-bold mb-6 text-white">Create New Workspace</h2>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Workspace Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. System Design Roadmap"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Description</label>
                <textarea
                  placeholder="What is this visual workspace mapping?"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 rounded-xl p-3 text-xs text-white outline-none resize-none h-20"
                />
              </div>

              {/* Starter Template picker */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Starter Template</label>
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 rounded-xl p-2.5 text-xs text-white outline-none cursor-pointer"
                >
                  <option value="blank">Blank Infinite Canvas</option>
                  <option value="system-design">AI System Design Blueprint</option>
                  <option value="mindmap">Brainstorming Mind Map</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Tags (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="ai, database, flow"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wide">Default Sharing</label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as any)}
                    className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 rounded-xl p-2 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="private">Private (Only You)</option>
                    <option value="public">Public (Shared Link)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                type="submit"
                disabled={creating}
                className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-2.5 rounded-xl text-xs active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                {creating ? <LucideLoader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Launch Canvas</span>
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 bg-neutral-900 border border-white/[0.08] hover:border-white/20 text-neutral-400 font-bold py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
