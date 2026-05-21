'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { LucideCpu, LucideSparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AiNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [agentName, setAgentName] = useState(data.label || 'AI Agent');
  const [prompt, setPrompt] = useState(data.content || 'System: You are a helpful assistant.\nUser: Answer query...');

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { label: agentName, content: prompt });
  };

  return (
    <div className={cn(
      "w-full h-full min-w-[300px] min-h-[180px] border rounded-2xl flex flex-col relative group text-white font-sans transition-all duration-300 overflow-hidden shadow-2xl",
      selected 
        ? 'border-purple-500 bg-[#0d0c15]/95 shadow-purple-500/10 ring-1 ring-purple-500' 
        : 'border-purple-900/40 bg-[#0b0a10]/95 hover:border-purple-500/40'
    )}>
      {/* Decorative neon linear top border */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-violet-500" />
      
      <NodeResizer
        color="#c084fc"
        minWidth={220}
        minHeight={120}
        isVisible={selected && !isReadOnly}
      />

      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Title Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-purple-950/20 border-b border-purple-500/10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-purple-500/15 border border-purple-500/30">
            <LucideCpu className="w-4 h-4 text-purple-400 animate-spin-slow" />
          </div>
          {isEditing ? (
            <input
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              onBlur={handleBlur}
              autoFocus
              className="bg-transparent border-0 outline-none font-semibold text-sm w-28 text-white focus:ring-1 focus:ring-purple-500 rounded px-1"
            />
          ) : (
            <span onDoubleClick={() => !isReadOnly && setIsEditing(true)} className="font-semibold text-sm tracking-wide text-purple-200 cursor-text">
              {agentName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[10px] text-purple-300 font-mono bg-purple-950/50 border border-purple-500/20 px-2 py-0.5 rounded-full">
          <LucideSparkles className="w-3 h-3 text-pink-400" />
          <span>INTELLIGENT</span>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 p-4 flex flex-col gap-2 overflow-auto text-left">
        <span className="text-[10px] font-bold text-purple-400/80 tracking-wider uppercase font-mono">
          Agent prompt instructions
        </span>
        <div className="flex-1 overflow-auto">
          {isEditing ? (
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onBlur={handleBlur}
              className="w-full h-full bg-neutral-950/40 border border-purple-500/10 rounded-lg p-2 font-mono text-xs text-neutral-200 resize-none outline-none focus:border-purple-500/30"
            />
          ) : (
            <div 
              onDoubleClick={() => !isReadOnly && setIsEditing(true)}
              className="w-full h-full bg-neutral-950/20 border border-white/[0.03] rounded-lg p-2 font-mono text-xs text-neutral-300 whitespace-pre-wrap overflow-y-auto cursor-text leading-relaxed"
            >
              {prompt || '// Double-click to write system directives...'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
