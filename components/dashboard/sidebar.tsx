'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { 
  LucideCompass, 
  LucideLayoutDashboard, 
  LucideFileText, 
  LucideHeart, 
  LucideFolder, 
  LucideSettings, 
  LucideLogOut, 
  LucidePlus,
  LucideLock
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Sidebar({ onCreateClick }: { onCreateClick: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navItems = [
    { name: 'Home', path: '/dashboard', icon: LucideLayoutDashboard },
    { name: 'My Workspaces', path: '/dashboard?tab=all', icon: LucideFileText },
    { name: 'Favorites', path: '/dashboard?tab=favorites', icon: LucideHeart },
  ];

  return (
    <aside className="w-64 border-r border-white/[0.08] bg-[#0c0c0e] flex flex-col justify-between shrink-0 font-sans text-white h-screen">
      
      {/* Brand & User Profile */}
      <div className="flex flex-col">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-6 py-6 border-b border-white/[0.04]">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center">
            <LucideCompass className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-wide bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
            INFINITY CANVAS
          </span>
        </div>

        {/* User Card */}
        {user && (
          <div className="flex items-center gap-3 px-6 py-4 border-b border-white/[0.04]">
            <img 
              src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`} 
              alt="avatar" 
              className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/25 p-0.5" 
            />
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold text-neutral-100 truncate">{user.username}</span>
              <span className="text-[10px] text-neutral-400 truncate">{user.email}</span>
            </div>
          </div>
        )}

        {/* Create Workspace Quick Button */}
        <div className="px-4 py-4">
          <button
            onClick={onCreateClick}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-xl py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-purple-900/20 active:scale-[0.98] cursor-pointer"
          >
            <LucidePlus className="w-4 h-4" />
            <span>Create Workspace</span>
          </button>
        </div>

        {/* Main Nav */}
        <nav className="px-3 py-2 space-y-1 text-left">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => router.push(item.path)}
              className={cn(
                "w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer",
                pathname === item.path || (item.path.includes('tab') && pathname.includes('tab'))
                  ? "bg-white/[0.04] text-purple-400 font-extrabold border border-white/[0.05]"
                  : "text-neutral-400 hover:text-neutral-200 bg-transparent hover:bg-white/[0.01]"
              )}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Footer Navigation (Settings & Logout) */}
      <div className="p-3 border-t border-white/[0.04]">
        <button
          onClick={handleLogout}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/15 flex items-center gap-3 transition-all cursor-pointer"
        >
          <LucideLogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

    </aside>
  );
}
