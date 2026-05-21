'use client';

import React, { useState } from 'react';
import { useCanvasStore } from '@/store/useCanvasStore';
import { 
  LucideSettings, 
  LucideMessageSquare, 
  LucideSparkles,
  LucideTrash2, 
  LucideArrowUp, 
  LucideCheckCircle, 
  LucideX,
  LucideChevronsUp,
  LucideChevronsDown,
  LucideSend,
  LucideThumbsUp,
  LucideDownload,
  LucideClipboard,
  LucideInfo
} from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';

export default function SidebarDetails() {
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const deleteNode = useCanvasStore((state) => state.deleteNode);
  const isReadOnly = useCanvasStore((state) => state.isReadOnly);
  
  // Comments and suggestions state
  const workspace = useCanvasStore((state) => state.workspace);
  const comments = useCanvasStore((state) => state.comments);
  const setComments = useCanvasStore((state) => state.setComments);
  const suggestions = useCanvasStore((state) => state.suggestions);
  const setSuggestions = useCanvasStore((state) => state.setSuggestions);

  const handleExportJson = () => {
    const exportData = {
      workspace: workspace ? { title: workspace.title, description: workspace.description } : null,
      nodes: nodes.map(n => ({ id: n.id, type: n.type, position: n.position, data: n.data })),
      edges: edges.map(e => ({ source: e.source, target: e.target, type: e.type, animated: e.animated, label: e.label }))
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${workspace?.title || 'workspace'}-canvas.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyState = () => {
    const exportData = {
      nodes: nodes.map(n => ({ id: n.id, type: n.type, position: n.position, data: n.data })),
      edges: edges.map(e => ({ source: e.source, target: e.target, type: e.type, animated: e.animated, label: e.label }))
    };
    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
    alert('Canvas JSON representation copied to clipboard!');
  };

  const [activeTab, setActiveTab] = useState<'properties' | 'comments' | 'suggestions'>('properties');
  const [commentText, setCommentText] = useState('');
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  // If nothing is selected, let's open comments/suggestions by default
  React.useEffect(() => {
    if (!selectedNodeId) {
      setActiveTab('comments');
    } else {
      setActiveTab('properties');
    }
  }, [selectedNodeId]);

  // Color options
  const colors = [
    { name: 'yellow', hex: 'bg-amber-100 border-amber-300' },
    { name: 'blue', hex: 'bg-sky-100 border-sky-300' },
    { name: 'green', hex: 'bg-emerald-100 border-emerald-300' },
    { name: 'pink', hex: 'bg-pink-100 border-pink-300' },
    { name: 'purple', hex: 'bg-purple-100 border-purple-300' },
  ];

  const shapes = ['rectangle', 'circle', 'diamond', 'capsule'];

  // Handle layer movement (simple z-index shifting)
  const handleLayerShift = (dir: 'front' | 'back') => {
    if (!selectedNode) return;
    const currentZ = selectedNode.data.zIndex || 0;
    const nextZ = dir === 'front' ? currentZ + 10 : Math.max(0, currentZ - 10);
    updateNodeData(selectedNode.id, { zIndex: nextZ });
  };

  // Add a general workspace comment (without nodes) or replying
  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim() || !workspace) return;
    try {
      const res = await axios.post(`/api/workspaces/${workspace.id}/comments/${commentId}/reply`, {
        text: replyText,
        authorName: 'Workspace User'
      });
      setComments(comments.map(c => c.id === commentId ? res.data.comment : c));
      setReplyText('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvoteComment = async (commentId: string) => {
    if (!workspace) return;
    try {
      const res = await axios.post(`/api/workspaces/${workspace.id}/comments/${commentId}/upvote`);
      setComments(comments.map(c => c.id === commentId ? { ...c, upvotes: res.data.upvotes } : c));
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveComment = async (commentId: string) => {
    if (isReadOnly || !workspace) return;
    try {
      await axios.post(`/api/workspaces/${workspace.id}/comments/${commentId}/resolve`);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Suggestions (Accept/Reject)
  const handleResolveSuggestion = async (suggestionId: string, action: 'accept' | 'reject') => {
    if (isReadOnly || !workspace) return;
    try {
      const res = await axios.post(`/api/workspaces/${workspace.id}/suggestions/${suggestionId}/resolve`, { action });
      
      if (action === 'accept' && res.data.node) {
        // Automatically apply the visual edits to the workspace
        updateNodeData(res.data.node.nodeId, {
          label: res.data.node.data.label,
          content: res.data.node.data.content,
          color: res.data.node.data.color
        });
      }

      setSuggestions(suggestions.filter(s => s.id !== suggestionId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="absolute right-6 top-6 bottom-6 w-80 z-40 backdrop-blur-xl bg-black/45 border border-white/[0.08] rounded-3xl flex flex-col shadow-2xl overflow-hidden font-sans text-white">
      {/* Header Tabs */}
      <div className="flex border-b border-white/[0.05] p-2 bg-black/20 shrink-0">
        <button
          onClick={() => setActiveTab('properties')}
          className={cn(
            "flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
            activeTab === 'properties' ? "bg-white/10 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          <LucideSettings className="w-3.5 h-3.5" />
          <span>Inspector</span>
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={cn(
            "flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
            activeTab === 'comments' ? "bg-white/10 text-white" : "text-neutral-400 hover:text-neutral-200"
          )}
        >
          <LucideMessageSquare className="w-3.5 h-3.5" />
          <span>Comments</span>
        </button>
        {!isReadOnly && (
          <button
            onClick={() => setActiveTab('suggestions')}
            className={cn(
              "flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
              activeTab === 'suggestions' ? "bg-white/10 text-white" : "text-neutral-400 hover:text-neutral-200"
            )}
          >
            <LucideSparkles className="w-3.5 h-3.5" />
            <span>Inbox</span>
          </button>
        )}
      </div>

      {/* Main Container Body */}
      <div className="flex-1 overflow-y-auto p-5">
        
        {/* Tab 1: Node Inspector Properties */}
        {activeTab === 'properties' && selectedNode && (
          <div className="space-y-6 text-left">
            <div className="border-b border-white/[0.05] pb-4">
              <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-1">Node Type</h3>
              <p className="text-xs text-purple-300 font-mono font-semibold uppercase">{selectedNode.type}</p>
            </div>

            {/* Custom label / text editing */}
            {!isReadOnly && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">Label Text</label>
                <input
                  type="text"
                  value={selectedNode.data.label || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                  className="w-full bg-neutral-900 border border-white/[0.08] focus:border-purple-500 focus:outline-none rounded-xl py-2 px-3 text-sm"
                />
              </div>
            )}

            {/* Font Size Selector */}
            {!isReadOnly && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">Font Size</label>
                <div className="flex gap-2">
                  {[12, 14, 16, 20].map((size) => (
                    <button
                      key={size}
                      onClick={() => updateNodeData(selectedNode.id, { fontSize: size })}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-all",
                        selectedNode.data.fontSize === size
                          ? "bg-purple-600 border-purple-500 text-white"
                          : "bg-neutral-900 border-white/[0.08] hover:border-white/20"
                      )}
                    >
                      {size}px
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shape customization (if flowchart Shape Node) */}
            {selectedNode.type === 'shapeNode' && !isReadOnly && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">Shape Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {shapes.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateNodeData(selectedNode.id, { shape: s })}
                      className={cn(
                        "py-1.5 rounded-lg border text-xs font-medium uppercase tracking-wider cursor-pointer",
                        selectedNode.data.shape === s
                          ? "bg-purple-600 border-purple-500"
                          : "bg-neutral-900 border-white/[0.08] hover:border-white/20"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sticky Color picker */}
            {(selectedNode.type === 'stickyNote' || selectedNode.type === 'mindMapNode' || selectedNode.type === 'shapeNode') && !isReadOnly && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">Theme Accent</label>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => updateNodeData(selectedNode.id, { color: c.name })}
                      className={cn(
                        "w-7 h-7 rounded-full border-2 cursor-pointer transition-all active:scale-95",
                        c.hex,
                        selectedNode.data.color === c.name ? "ring-2 ring-purple-500 ring-offset-2 ring-offset-black scale-110" : ""
                      )}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Layering (z-index) */}
            {!isReadOnly && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">Layer Ordering</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLayerShift('front')}
                    className="flex-1 bg-neutral-900 border border-white/[0.08] hover:border-white/20 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LucideChevronsUp className="w-3.5 h-3.5 text-purple-400" />
                    <span>Bring Front</span>
                  </button>
                  <button
                    onClick={() => handleLayerShift('back')}
                    className="flex-1 bg-neutral-900 border border-white/[0.08] hover:border-white/20 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LucideChevronsDown className="w-3.5 h-3.5 text-purple-400" />
                    <span>Send Back</span>
                  </button>
                </div>
              </div>
            )}

            {/* Delete Component */}
            {!isReadOnly && (
              <button
                onClick={() => deleteNode(selectedNode.id)}
                className="w-full bg-rose-950/20 border border-rose-500/30 hover:bg-rose-900/30 text-rose-300 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all mt-4 cursor-pointer"
              >
                <LucideTrash2 className="w-4 h-4" />
                <span>Delete Component</span>
              </button>
            )}
          </div>
        )}

        {activeTab === 'properties' && !selectedNode && (
          <div className="space-y-6 text-left">
            <div className="border-b border-white/[0.05] pb-4">
              <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-1">Canvas Details</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">Select any component on the canvas to inspect and edit its custom visual styling details.</p>
            </div>

            {/* Canvas Statistics */}
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <LucideInfo className="w-3.5 h-3.5 text-purple-400" />
                <span>Statistics</span>
              </h4>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-neutral-900/60 p-2.5 rounded-xl border border-white/[0.03]">
                  <span className="block text-lg font-bold text-purple-300">{nodes.length}</span>
                  <span className="text-[9px] font-semibold text-neutral-500 uppercase">Nodes</span>
                </div>
                <div className="bg-neutral-900/60 p-2.5 rounded-xl border border-white/[0.03]">
                  <span className="block text-lg font-bold text-blue-300">{edges.length}</span>
                  <span className="text-[9px] font-semibold text-neutral-500 uppercase">Edges</span>
                </div>
              </div>
            </div>

            {/* Exporters and Downloads */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wide">Export Layout</h4>
              
              <button
                onClick={handleExportJson}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-lg shadow-purple-900/20"
              >
                <LucideDownload className="w-4 h-4" />
                <span>Export JSON Config</span>
              </button>

              <button
                onClick={handleCopyState}
                className="w-full bg-neutral-900 border border-white/[0.08] hover:border-white/20 text-neutral-300 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <LucideClipboard className="w-4 h-4 text-purple-400" />
                <span>Copy JSON Blueprint</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Canvas Comments System */}
        {activeTab === 'comments' && (
          <div className="space-y-4 text-left">
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider border-b border-white/[0.05] pb-2">
              Comment Threads ({comments.length})
            </h3>
            
            {comments.length === 0 ? (
              <div className="text-center py-8 text-neutral-500 text-xs">
                No active comment pins on this canvas.<br/>Enable comment pins in toolbar to place one.
              </div>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div key={comment.id} className="bg-white/[0.02] border border-white/[0.05] p-3.5 rounded-2xl flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-purple-600/20 flex items-center justify-center text-[10px] font-bold text-purple-300 uppercase ring-1 ring-purple-500/30">
                          {comment.authorName[0]}
                        </div>
                        <span className="text-xs font-semibold text-neutral-200">{comment.authorName}</span>
                      </div>
                      
                      {!isReadOnly && (
                        <button
                          onClick={() => handleResolveComment(comment.id)}
                          className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <LucideCheckCircle className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </button>
                      )}
                    </div>
                    
                    <p className="text-xs text-neutral-300 leading-normal pl-0.5">{comment.text}</p>
                    
                    {/* Upvote & Replies Toggle */}
                    <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-semibold border-t border-white/[0.03] pt-2">
                      <button
                        onClick={() => handleUpvoteComment(comment.id)}
                        className="flex items-center gap-1 hover:text-purple-400 cursor-pointer"
                      >
                        <LucideThumbsUp className="w-3 h-3" />
                        <span>Upvote ({comment.upvotes || 0})</span>
                      </button>
                      
                      <button
                        onClick={() => setActiveCommentId(activeCommentId === comment.id ? null : comment.id)}
                        className="flex items-center gap-1 hover:text-purple-400 cursor-pointer"
                      >
                        <LucideMessageSquare className="w-3 h-3" />
                        <span>Replies ({comment.replies?.length || 0})</span>
                      </button>
                    </div>

                    {/* Replies listing */}
                    {activeCommentId === comment.id && (
                      <div className="mt-2 space-y-2 border-l border-white/[0.05] pl-3.5">
                        {comment.replies?.map((r) => (
                          <div key={r.id} className="text-xs">
                            <span className="font-semibold text-neutral-300">{r.authorName}: </span>
                            <span className="text-neutral-400">{r.text}</span>
                          </div>
                        ))}
                        
                        <div className="flex gap-2 mt-1">
                          <input
                            type="text"
                            placeholder="Write reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="flex-1 bg-neutral-900 border border-white/[0.08] focus:border-purple-500 focus:outline-none rounded-lg px-2 py-1 text-xs"
                          />
                          <button
                            onClick={() => handleAddReply(comment.id)}
                            className="bg-purple-600 hover:bg-purple-500 rounded-lg p-1.5 flex items-center justify-center cursor-pointer"
                          >
                            <LucideSend className="w-3.5 h-3.5 text-white" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Workspace Improvement Suggestions (Owner View) */}
        {activeTab === 'suggestions' && !isReadOnly && (
          <div className="space-y-4 text-left">
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider border-b border-white/[0.05] pb-2">
              Improvement Inbox ({suggestions.length})
            </h3>

            {suggestions.length === 0 ? (
              <div className="text-center py-8 text-neutral-500 text-xs">
                No pending suggestions for this workspace.<br/>Share the visual link to gather external input!
              </div>
            ) : (
              <div className="space-y-3">
                {suggestions.map((s) => (
                  <div key={s.id} className="bg-white/[0.02] border border-white/[0.05] p-3.5 rounded-2xl flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-purple-300">{s.authorName}</span>
                      <span className="text-[9px] font-bold text-pink-400 bg-pink-950/40 border border-pink-500/20 px-1.5 py-0.5 rounded-full uppercase">
                        {s.type} SUGGESTION
                      </span>
                    </div>

                    <div className="bg-black/35 rounded-xl p-2.5 border border-white/[0.03] space-y-1">
                      <span className="text-[10px] text-neutral-500 font-bold uppercase">Proposed Edits:</span>
                      {s.suggestedChange.label && (
                        <p className="text-xs text-neutral-300">
                          Label: <span className="font-semibold text-white">"{s.suggestedChange.label}"</span>
                        </p>
                      )}
                      {s.suggestedChange.content && (
                        <p className="text-xs text-neutral-400 truncate">
                          Content: "{s.suggestedChange.content}"
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 pt-1 border-t border-white/[0.03]">
                      <button
                        onClick={() => handleResolveSuggestion(s.id, 'accept')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-1.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] transition-all"
                      >
                        <LucideCheckCircle className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => handleResolveSuggestion(s.id, 'reject')}
                        className="flex-1 bg-neutral-900 border border-white/[0.08] hover:border-white/20 text-neutral-400 rounded-lg py-1.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] transition-all"
                      >
                        <LucideX className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
