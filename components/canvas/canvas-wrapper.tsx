'use client';

import React, { useRef, useState, useEffect } from 'react';
import { 
  ReactFlow, 
  Background, 
  BackgroundVariant, 
  MiniMap, 
  Controls, 
  ReactFlowProvider,
  useReactFlow
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useCanvasStore } from '@/store/useCanvasStore';
import { nodeTypes } from './custom-nodes';
import Toolbar from './toolbar';
import ControlPanel from './control-panel';
import SidebarDetails from './sidebar-details';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { LucideMessageSquare, LucideCheckCircle, LucideCompass, LucideSparkles, LucideX } from 'lucide-react';

function CanvasMain() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useReactFlow();

  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const comments = useCanvasStore((state) => state.comments);
  const setComments = useCanvasStore((state) => state.setComments);
  const suggestions = useCanvasStore((state) => state.suggestions);
  const setSuggestions = useCanvasStore((state) => state.setSuggestions);

  const onNodesChange = useCanvasStore((state) => state.onNodesChange);
  const onEdgesChange = useCanvasStore((state) => state.onEdgesChange);
  const onConnect = useCanvasStore((state) => state.onConnect);
  
  const setSelectedNodeId = useCanvasStore((state) => state.setSelectedNodeId);
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const deleteNode = useCanvasStore((state) => state.deleteNode);
  const copyNode = useCanvasStore((state) => state.copyNode);
  const pasteNode = useCanvasStore((state) => state.pasteNode);
  
  const commentsMode = useCanvasStore((state) => state.commentsMode);
  const setCommentsMode = useCanvasStore((state) => state.setCommentsMode);
  const suggestionsMode = useCanvasStore((state) => state.suggestionsMode);
  const setSuggestionsMode = useCanvasStore((state) => state.setSuggestionsMode);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  const workspace = useCanvasStore((state) => state.workspace);

  const [snapToGrid, setSnapToGrid] = useState(true);

  // States for dropping a new comment pin
  const [commentPinPos, setCommentPinPos] = useState<{ x: number; y: number } | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [suggestionNodeId, setSuggestionNodeId] = useState<string | null>(null);
  const [suggestionLabel, setSuggestionLabel] = useState('');

  // Handle keyboard shortcuts (Copy-Paste / Delete)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return; // Don't interrupt typing
      }

      if ((e.key === 'Backspace' || e.key === 'Delete') && selectedNodeId) {
        deleteNode(selectedNodeId);
      }

      if (e.ctrlKey && e.key === 'c' && selectedNodeId) {
        copyNode(selectedNodeId);
      }

      if (e.ctrlKey && e.key === 'v') {
        // paste at standard mouse position or center
        const { x, y, zoom } = reactFlowInstance.getViewport();
        const posX = (window.innerWidth / 2 - x) / zoom;
        const posY = (window.innerHeight / 2 - y) / zoom;
        pasteNode({ x: posX, y: posY });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, deleteNode, copyNode, pasteNode, reactFlowInstance]);

  // Click on Node
  const onNodeClick = (_: any, node: any) => {
    setSelectedNodeId(node.id);
    
    // If in suggestion mode, select this node as the target for suggestion
    if (suggestionsMode) {
      setSuggestionNodeId(node.id);
      setSuggestionLabel(node.data.label || '');
    }
  };

  // Click on Canvas Pane to deselect or drop comment pins
  const onPaneClick = (e: React.MouseEvent) => {
    setSelectedNodeId(null);
    setSuggestionNodeId(null);

    if (commentsMode && workspace) {
      // Calculate coordinates relative to canvas zoom/pan
      const rect = reactFlowWrapper.current?.getBoundingClientRect();
      if (!rect) return;
      
      const viewport = reactFlowInstance.getViewport();
      const clickX = (e.clientX - rect.left - viewport.x) / viewport.zoom;
      const clickY = (e.clientY - rect.top - viewport.y) / viewport.zoom;

      setCommentPinPos({ x: clickX, y: clickY });
    }
  };

  // Submit Canvas Comment
  const handleSaveComment = async () => {
    if (!commentInput.trim() || !commentPinPos || !workspace) return;
    try {
      const res = await axios.post(`/api/workspaces/${workspace.id}/comments`, {
        text: commentInput,
        position: commentPinPos,
        authorName: 'Anonymous Canvas User'
      });
      setComments([...comments, res.data.comment]);
      setCommentInput('');
      setCommentPinPos(null);
      setCommentsMode(false); // turn off pin mode
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Improvement Suggestion
  const handleSaveSuggestion = async () => {
    if (!suggestionNodeId || !suggestionLabel.trim() || !workspace) return;
    try {
      const res = await axios.post(`/api/workspaces/${workspace.id}/suggestions`, {
        nodeId: suggestionNodeId,
        suggestedChange: { label: suggestionLabel },
        authorName: 'Visual Contributor'
      });
      setSuggestions([...suggestions, res.data.suggestion]);
      setSuggestionNodeId(null);
      setSuggestionLabel('');
      setSuggestionsMode(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full h-full relative" ref={reactFlowWrapper}>
      {/* Floating Canvas Action Overlays */}
      <Toolbar />
      <ControlPanel snapToGrid={snapToGrid} setSnapToGrid={setSnapToGrid} />
      <SidebarDetails />

      {/* Floating New Comment Modal Anchor */}
      {commentPinPos && (
        <div 
          className="absolute z-[999] backdrop-blur-xl bg-black/85 border border-purple-500/30 p-4 rounded-2xl flex flex-col gap-2.5 shadow-2xl w-64 text-left"
          style={{
            left: `${(commentPinPos.x * reactFlowInstance.getViewport().zoom) + reactFlowInstance.getViewport().x}px`,
            top: `${(commentPinPos.y * reactFlowInstance.getViewport().zoom) + reactFlowInstance.getViewport().y}px`,
          }}
        >
          <div className="flex justify-between items-center text-xs text-neutral-400 font-semibold border-b border-white/[0.05] pb-2">
            <div className="flex items-center gap-1.5">
              <LucideMessageSquare className="w-3.5 h-3.5 text-purple-400" />
              <span>New Comment Pin</span>
            </div>
            <button onClick={() => setCommentPinPos(null)} className="hover:text-white cursor-pointer"><LucideX className="w-3.5 h-3.5" /></button>
          </div>
          <textarea
            placeholder="Write comment details..."
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 rounded-lg p-2 text-xs text-white resize-none h-20 outline-none"
            autoFocus
          />
          <button
            onClick={handleSaveComment}
            className="bg-purple-600 hover:bg-purple-500 text-white rounded-lg py-1.5 text-xs font-bold transition-all cursor-pointer"
          >
            Drop Comment
          </button>
        </div>
      )}

      {/* Floating Visual Suggestion Dialog */}
      {suggestionNodeId && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[999] backdrop-blur-xl bg-[#0e0d16]/95 border border-pink-500/30 p-4 rounded-3xl flex flex-col gap-3 shadow-2xl w-96 text-left">
          <div className="flex justify-between items-center text-xs text-neutral-400 font-semibold border-b border-purple-500/10 pb-2">
            <div className="flex items-center gap-1.5">
              <LucideSparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              <span>Suggest Improvement for Node {suggestionNodeId}</span>
            </div>
            <button onClick={() => setSuggestionNodeId(null)} className="hover:text-white cursor-pointer"><LucideX className="w-3.5 h-3.5" /></button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-neutral-500 tracking-wide uppercase">Proposed Text Label</label>
            <input
              type="text"
              value={suggestionLabel}
              onChange={(e) => setSuggestionLabel(e.target.value)}
              className="w-full bg-neutral-950 border border-white/[0.05] focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          <button
            onClick={handleSaveSuggestion}
            className="bg-pink-600 hover:bg-pink-500 text-white rounded-xl py-2 text-xs font-bold transition-all cursor-pointer shadow-lg shadow-pink-900/20"
          >
            Submit Suggestion
          </button>
        </div>
      )}

      {/* React Flow Core Engine */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        snapToGrid={snapToGrid}
        snapGrid={[20, 20]}
        fitView
        colorMode="dark"
        className={cn(
          "bg-[#09090c]",
          commentsMode && "cursor-cell",
          suggestionsMode && "cursor-help"
        )}
      >
        <Background variant={BackgroundVariant.Dots} size={1} gap={20} color="#333" />
        
        {/* Render visual Comment pin icons on the canvas */}
        {comments.map((comment) => (
          <div
            key={comment.id}
            onClick={() => setSelectedNodeId(null)}
            className="absolute z-[99] w-6 h-6 rounded-full bg-purple-500 border-2 border-white shadow-lg flex items-center justify-center text-white cursor-pointer active:scale-90 transition-all select-none font-sans text-[10px] font-bold"
            style={{
              left: `${(comment.position.x * reactFlowInstance.getViewport().zoom) + reactFlowInstance.getViewport().x - 12}px`,
              top: `${(comment.position.y * reactFlowInstance.getViewport().zoom) + reactFlowInstance.getViewport().y - 12}px`,
            }}
            title={`Comment by ${comment.authorName}`}
          >
            💬
          </div>
        ))}

        <MiniMap 
          style={{ height: 100, width: 150, borderRadius: 12 }} 
          className="bg-black/50 border border-white/5 rounded-xl !bg-[#000]"
          nodeColor={(n) => {
            if (n.type === 'stickyNote') return '#fef08a';
            if (n.type === 'aiAgent') return '#a78bfa';
            if (n.type === 'apiBlock') return '#3b82f6';
            return '#1e1b4b';
          }}
          maskColor="rgba(0,0,0,0.6)"
        />
        <Controls showInteractive={false} className="!bg-[#000] !border-white/5" />
      </ReactFlow>
    </div>
  );
}

export default function CanvasWrapper() {
  return (
    <ReactFlowProvider>
      <CanvasMain />
    </ReactFlowProvider>
  );
}
