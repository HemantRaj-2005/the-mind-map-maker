'use client';

import React from 'react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useReactFlow } from '@xyflow/react';
import { 
  LucideType, 
  LucideStickyNote, 
  LucideFileText, 
  LucideTerminal, 
  LucideShapes, 
  LucideGlobe, 
  LucideCpu, 
  LucideNetwork,
  LucideMessageSquare,
  LucideSparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Toolbar() {
  const addNode = useCanvasStore((state) => state.addNode);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const commentsMode = useCanvasStore((state) => state.commentsMode);
  const setCommentsMode = useCanvasStore((state) => state.setCommentsMode);
  const suggestionsMode = useCanvasStore((state) => state.suggestionsMode);
  const setSuggestionsMode = useCanvasStore((state) => state.setSuggestionsMode);
  
  const reactFlowInstance = useReactFlow();

  const handleAddNode = (type: string, extraData = {}) => {
    if (isReadOnly) return;
    
    // Calculate center of screen inside the React Flow coordinates
    const { x, y, zoom } = reactFlowInstance.getViewport();
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    const posX = (width / 2 - x) / zoom - 100;
    const posY = (height / 2 - y) / zoom - 50;

    const newNode = {
      id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: type as any,
      position: { x: posX, y: posY },
      data: {
        label: `New ${type.replace(/([A-Z])/g, ' $1')}`,
        fontSize: 14,
        ...extraData
      },
    };

    addNode(newNode);
  };

  const tools = [
    { 
      type: 'textBlock', 
      icon: LucideType, 
      label: 'Text Box', 
      action: () => handleAddNode('textBlock', { textColor: '#ffffff' }) 
    },
    { 
      type: 'stickyNote', 
      icon: LucideStickyNote, 
      label: 'Sticky Note', 
      action: () => handleAddNode('stickyNote', { color: 'yellow' }) 
    },
    { 
      type: 'markdownCard', 
      icon: LucideFileText, 
      label: 'Markdown Card', 
      action: () => handleAddNode('markdownCard', { content: '# Header\nWrite markdown here...' }) 
    },
    { 
      type: 'codeBlock', 
      icon: LucideTerminal, 
      label: 'Code Terminal', 
      action: () => handleAddNode('codeBlock', { content: 'const server = http.createServer();', language: 'javascript' }) 
    },
    { 
      type: 'shapeNode', 
      icon: LucideShapes, 
      label: 'Flow Shape', 
      action: () => handleAddNode('shapeNode', { shape: 'rectangle', color: 'purple' }) 
    },
    { 
      type: 'apiBlock', 
      icon: LucideGlobe, 
      label: 'API Node', 
      action: () => handleAddNode('apiBlock', { method: 'GET', url: '/api/v1/users', status: '200 OK' }) 
    },
    { 
      type: 'aiAgent', 
      icon: LucideCpu, 
      label: 'AI Agent', 
      action: () => handleAddNode('aiAgent', { label: 'Code Reviewer Agent', content: 'Act as a principal software engineer...' }) 
    },
    { 
      type: 'mindMapNode', 
      icon: LucideNetwork, 
      label: 'Mindmap Node', 
      action: () => handleAddNode('mindMapNode', { color: 'blue' }) 
    },
  ];

  return (
    <div className="absolute left-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3.5">
      {/* Node Elements Floating Toolbar */}
      {!isReadOnly && (
        <div className="backdrop-blur-xl bg-black/40 border border-white/[0.08] p-2 rounded-2xl flex flex-col gap-1.5 shadow-2xl relative">
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-neutral-500 tracking-widest uppercase">
            Build
          </div>
          {tools.map((tool) => (
            <button
              key={tool.type}
              onClick={tool.action}
              title={tool.label}
              className="w-10 h-10 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-purple-600/20 hover:border-purple-500/30 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95 group"
            >
              <tool.icon className="w-5 h-5 group-hover:scale-105 transition-transform" />
            </button>
          ))}
        </div>
      )}

      {/* Collaboration / Mode Toggles */}
      <div className="backdrop-blur-xl bg-black/40 border border-white/[0.08] p-2 rounded-2xl flex flex-col gap-1.5 shadow-2xl relative">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-neutral-500 tracking-widest uppercase whitespace-nowrap">
          Discuss
        </div>
        {/* Comment Drop Pins Mode */}
        <button
          onClick={() => setCommentsMode(!commentsMode)}
          title="Place Comment Pin"
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 border",
            commentsMode
              ? "bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-500/20"
              : "bg-white/[0.02] border-white/[0.04] text-neutral-300 hover:bg-white/[0.05] hover:text-white"
          )}
        >
          <LucideMessageSquare className="w-5 h-5" />
        </button>

        {/* Suggest Improvement Mode */}
        <button
          onClick={() => setSuggestionsMode(!suggestionsMode)}
          title="Suggest Visual Improvement"
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 border",
            suggestionsMode
              ? "bg-pink-600 border-pink-400 text-white shadow-lg shadow-pink-500/20"
              : "bg-white/[0.02] border-white/[0.04] text-neutral-300 hover:bg-white/[0.05] hover:text-white"
          )}
        >
          <LucideSparkles className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
