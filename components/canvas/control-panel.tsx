'use client';

import React from 'react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useReactFlow } from '@xyflow/react';
import { 
  LucideZoomIn, 
  LucideZoomOut, 
  LucideMaximize, 
  LucideCloudRain, 
  LucideCloudLightning, 
  LucideCloud,
  LucideGrid
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ControlPanel({ snapToGrid, setSnapToGrid }: { snapToGrid: boolean, setSnapToGrid: (val: boolean) => void }) {
  const saveStatus = useCanvasStore((state) => state.saveStatus);
  const reactFlowInstance = useReactFlow();

  const handleZoomIn = () => reactFlowInstance.zoomIn({ duration: 300 });
  const handleZoomOut = () => reactFlowInstance.zoomOut({ duration: 300 });
  const handleFitView = () => reactFlowInstance.fitView({ duration: 300 });

  return (
    <div className="absolute bottom-6 left-6 z-50 flex items-center gap-4">
      {/* Zoom and Canvas controls */}
      <div className="backdrop-blur-xl bg-black/40 border border-white/[0.08] p-1.5 rounded-2xl flex items-center gap-1 shadow-2xl">
        <button
          onClick={handleZoomIn}
          title="Zoom In"
          className="w-8 h-8 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <LucideZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="Zoom Out"
          className="w-8 h-8 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <LucideZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleFitView}
          title="Fit Screen"
          className="w-8 h-8 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <LucideMaximize className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-white/10 mx-1" />

        <button
          onClick={() => setSnapToGrid(!snapToGrid)}
          title="Toggle Grid Snapping"
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer",
            snapToGrid 
              ? "bg-purple-600/25 border border-purple-500/30 text-purple-400" 
              : "hover:bg-white/10 text-neutral-300 hover:text-white border border-transparent"
          )}
        >
          <LucideGrid className="w-4 h-4" />
        </button>
      </div>

      {/* Sync / Save Status Cloud Indicator */}
      <div className={cn(
        "backdrop-blur-xl bg-black/40 border p-2 rounded-2xl flex items-center gap-2 text-xs font-semibold select-none shadow-2xl transition-all duration-300",
        saveStatus === 'saved' && "border-emerald-500/20 text-emerald-400",
        saveStatus === 'saving' && "border-purple-500/20 text-purple-400",
        saveStatus === 'error' && "border-rose-500/20 text-rose-400",
        saveStatus === 'idle' && "border-white/[0.08] text-neutral-400"
      )}>
        {saveStatus === 'saving' && (
          <>
            <LucideCloudLightning className="w-4 h-4 text-purple-400 animate-bounce" />
            <span>Syncing...</span>
          </>
        )}
        {saveStatus === 'saved' && (
          <>
            <LucideCloud className="w-4 h-4 text-emerald-400" />
            <span>Saved to Cloud</span>
          </>
        )}
        {saveStatus === 'error' && (
          <>
            <LucideCloudRain className="w-4 h-4 text-rose-400 animate-pulse" />
            <span>Save Failed</span>
          </>
        )}
        {saveStatus === 'idle' && (
          <>
            <LucideCloud className="w-4 h-4" />
            <span>Connected</span>
          </>
        )}
      </div>
    </div>
  );
}
