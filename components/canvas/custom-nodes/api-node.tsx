'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { LucideGlobe, LucideChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ApiNode({ id, data, selected }: any) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const [isEditing, setIsEditing] = useState(false);
  const [url, setUrl] = useState(data.url || '/api/v1/resource');
  const [method, setMethod] = useState(data.method || 'GET');
  const [status, setStatus] = useState(data.status || '200 OK');

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { url, method, status, label: `${method} ${url}` });
  };

  const methodColors: Record<string, string> = {
    GET: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    POST: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    PUT: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    DELETE: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    PATCH: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };

  return (
    <div className={cn(
      "w-full h-full min-w-[280px] min-h-[120px] border border-white/[0.08] backdrop-blur-xl bg-[#0c0c0e]/95 rounded-2xl p-4 flex flex-col justify-between relative group text-white font-sans transition-all duration-300 shadow-xl",
      selected ? 'ring-2 ring-purple-500 shadow-purple-500/10' : 'hover:border-white/15'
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

      {/* Header */}
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-400 mb-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <LucideGlobe className="w-3.5 h-3.5 text-purple-400" />
          <span>API ROUTE BLOCK</span>
        </div>
        <span className="text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-1.5 py-0.5 rounded-full font-mono">
          {status}
        </span>
      </div>

      {/* Inputs / Render */}
      <div className="flex-1 flex flex-col gap-2 justify-center my-1.5">
        {isReadOnly ? (
          <div className="flex items-center gap-2">
            <span className={cn("text-xs font-mono font-bold px-2 py-0.5 border rounded shrink-0", methodColors[method])}>
              {method}
            </span>
            <span className="font-mono text-sm text-neutral-200 break-all select-none">
              {url}
            </span>
          </div>
        ) : (
          <div className="flex gap-2 items-center">
            {/* Method selector */}
            <div className="relative shrink-0">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                onBlur={handleBlur}
                className="appearance-none font-mono text-xs font-bold px-2.5 py-1.5 border rounded bg-neutral-900 border-white/[0.08] text-purple-400 focus:outline-none focus:border-purple-500 cursor-pointer pr-6"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
              <LucideChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
            </div>

            {/* URL input */}
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={handleBlur}
              placeholder="/api/v1/users"
              className="flex-1 bg-neutral-900/60 border border-white/[0.08] hover:border-white/20 focus:border-purple-500 focus:outline-none focus:ring-0 rounded-lg py-1.5 px-3 font-mono text-sm text-neutral-200"
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-[10px] text-neutral-500 text-left shrink-0">
        Double click components to customize path or details
      </div>
    </div>
  );
}
