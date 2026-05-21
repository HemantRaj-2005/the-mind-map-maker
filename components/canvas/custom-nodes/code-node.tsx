'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { LucideCode, LucideCopy, LucideCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CodeNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [code, setCode] = useState(data.content || `function add(a, b) {\n  return a + b;\n}`);
  const [language, setLanguage] = useState(data.language || 'typescript');
  const [copied, setCopied] = useState(false);

  const handleDoubleClick = () => {
    if (isReadOnly) return;
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { content: code, language });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      "w-full h-full min-w-[280px] min-h-[160px] border border-white/[0.08] backdrop-blur-xl bg-[#09090c]/95 rounded-2xl flex flex-col relative group text-white font-mono transition-all duration-300 shadow-2xl",
      selected ? 'ring-2 ring-violet-500 shadow-violet-500/10' : 'hover:border-white/15'
    )}>
      <NodeResizer
        color="#8b5cf6"
        minWidth={200}
        minHeight={100}
        isVisible={selected && !isReadOnly}
      />

      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-black/40 rounded-t-2xl shrink-0">
        <div className="flex items-center gap-2">
          {/* Terminal control lights */}
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
          </div>
          
          <div className="flex items-center gap-1.5 ml-2 text-xs font-semibold text-neutral-400">
            <LucideCode className="w-3.5 h-3.5 text-violet-400" />
            {isEditing ? (
              <input
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="language"
                className="bg-transparent border-0 outline-none w-20 text-neutral-200 focus:ring-1 focus:ring-violet-500 rounded px-1"
              />
            ) : (
              <span className="uppercase tracking-wider text-[10px] text-violet-300 bg-violet-900/30 border border-violet-500/20 px-1.5 py-0.5 rounded">
                {language}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-neutral-200 transition-all cursor-pointer"
        >
          {copied ? <LucideCheck className="w-3.5 h-3.5 text-green-400" /> : <LucideCopy className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Terminal Code Body */}
      <div className="flex-1 overflow-auto p-4 text-xs leading-relaxed text-left">
        {isEditing ? (
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onBlur={handleBlur}
            autoFocus
            className="w-full h-full bg-transparent border-0 outline-none text-left resize-none text-emerald-400 font-mono overflow-y-auto p-0 whitespace-pre"
          />
        ) : (
          <pre
            onDoubleClick={handleDoubleClick}
            className="w-full h-full text-left font-mono cursor-text whitespace-pre overflow-x-auto text-emerald-400/90"
          >
            {code || '// Double-click to write code...'}
          </pre>
        )}
      </div>
    </div>
  );
}
