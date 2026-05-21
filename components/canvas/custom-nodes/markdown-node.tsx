'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { LucideFileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MarkdownNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [markdown, setMarkdown] = useState(data.content || '# Heading\nDouble-click to write **markdown** here...');

  const handleDoubleClick = () => {
    if (isReadOnly) return;
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { content: markdown, label: markdown.split('\n')[0].replace(/[#*`_-]/g, '').trim() });
  };

  // Simple markdown to HTML parser for rendering in card
  const parseMarkdown = (md: string) => {
    if (!md) return '';
    return md
      .replace(/^### (.*$)/gim, '<h3 class="text-md font-bold text-neutral-100 mt-2 mb-1">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold text-neutral-100 mt-3 mb-1.5 border-b border-white/10 pb-0.5">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-xl font-extrabold text-neutral-100 mt-4 mb-2">$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/`(.*)`/gim, '<code class="bg-black/40 px-1 py-0.5 rounded font-mono text-xs text-purple-300">$1</code>')
      .replace(/^\s*-\s(.*$)/gim, '<li class="ml-4 list-disc text-sm text-neutral-300">$1</li>')
      .split('\n')
      .map(line => {
        if (!line.trim()) return '<br/>';
        if (line.includes('<h') || line.includes('<li') || line.includes('<br')) return line;
        return `<p class="text-sm text-neutral-300 leading-relaxed mb-1">${line}</p>`;
      })
      .join('');
  };

  return (
    <div className={cn(
      "w-full h-full min-w-[220px] min-h-[140px] border border-white/[0.08] backdrop-blur-xl bg-[#141418]/90 rounded-2xl p-4 flex flex-col relative group text-white font-sans transition-all duration-300",
      selected ? 'ring-2 ring-purple-500 shadow-purple-500/10' : 'hover:border-white/15 shadow-xl shadow-black/30'
    )}>
      <NodeResizer
        color="#8b5cf6"
        minWidth={150}
        minHeight={100}
        isVisible={selected && !isReadOnly}
      />

      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Header Badge */}
      <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 mb-3 border-b border-white/[0.05] pb-2 shrink-0">
        <LucideFileText className="w-3.5 h-3.5 text-purple-400" />
        <span>MARKDOWN CARD</span>
      </div>

      <div className="flex-1 overflow-auto pr-1">
        {isEditing ? (
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            onBlur={handleBlur}
            autoFocus
            className="w-full h-full bg-transparent border-0 outline-none text-left resize-none text-neutral-100 text-sm font-mono overflow-y-auto p-0"
          />
        ) : (
          <div
            onDoubleClick={handleDoubleClick}
            className="w-full h-full text-left break-words cursor-text prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: parseMarkdown(markdown) }}
          />
        )}
      </div>
    </div>
  );
}
