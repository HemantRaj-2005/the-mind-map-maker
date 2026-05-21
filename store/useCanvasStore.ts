import { create } from 'zustand';
import { Workspace, WorkspaceNode, WorkspaceEdge, Comment, Suggestion } from '@/types';
import { applyNodeChanges, applyEdgeChanges, NodeChange, EdgeChange, Connection } from '@xyflow/react';
import axios from 'axios';

interface CanvasState {
  workspace: Workspace | null;
  nodes: WorkspaceNode[];
  edges: WorkspaceEdge[];
  comments: Comment[];
  suggestions: Suggestion[];
  selectedNodeId: string | null;
  copiedNode: WorkspaceNode | null;
  
  // Interactive UI modes
  commentsMode: boolean;
  suggestionsMode: boolean;
  saveStatus: 'saved' | 'saving' | 'error' | 'idle';
  isReadOnly: boolean;
  
  // State Setters
  setWorkspace: (workspace: Workspace | null) => void;
  setNodes: (nodes: WorkspaceNode[]) => void;
  setEdges: (edges: WorkspaceEdge[]) => void;
  setComments: (comments: Comment[]) => void;
  setSuggestions: (suggestions: Suggestion[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  setCommentsMode: (active: boolean) => void;
  setSuggestionsMode: (active: boolean) => void;
  setReadOnly: (readOnly: boolean) => void;
  setSaveStatus: (status: 'saved' | 'saving' | 'error' | 'idle') => void;

  // React Flow Handlers
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;

  // Canvas Manipulators
  addNode: (node: WorkspaceNode) => void;
  updateNodeData: (id: string, data: any) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: WorkspaceEdge) => void;
  deleteEdge: (id: string) => void;
  
  // Copy-Paste System
  copyNode: (id: string) => void;
  pasteNode: (position: { x: number; y: number }) => void;

  // Data Fetching & Syncing
  fetchWorkspaceData: (slugOrId: string, isSlug?: boolean) => Promise<Workspace | null>;
  autosaveWorkspace: () => Promise<void>;
}

// Global debounce timer for autosaving node/edge state
let autosaveTimeout: NodeJS.Timeout | null = null;

export const useCanvasStore = create<CanvasState>((set, get) => ({
  workspace: null,
  nodes: [],
  edges: [],
  comments: [],
  suggestions: [],
  selectedNodeId: null,
  copiedNode: null,
  commentsMode: false,
  suggestionsMode: false,
  saveStatus: 'idle',
  isReadOnly: false,

  setWorkspace: (workspace) => set({ workspace }),
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setComments: (comments) => set({ comments }),
  setSuggestions: (suggestions) => set({ suggestions }),
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setCommentsMode: (commentsMode) => set({ commentsMode, suggestionsMode: false }),
  setSuggestionsMode: (suggestionsMode) => set({ suggestionsMode, commentsMode: false }),
  setReadOnly: (isReadOnly) => set({ isReadOnly }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),

  // React Flow node transformations
  onNodesChange: (changes) => {
    if (get().isReadOnly) return;
    const currentNodes = get().nodes as any[];
    const nextNodes = applyNodeChanges(changes, currentNodes) as WorkspaceNode[];
    set({ nodes: nextNodes });
    
    // Trigger debounced autosave on visual changes
    get().triggerAutosave();
  },

  onEdgesChange: (changes) => {
    if (get().isReadOnly) return;
    const currentEdges = get().edges as any[];
    const nextEdges = applyEdgeChanges(changes, currentEdges) as WorkspaceEdge[];
    set({ edges: nextEdges });
    
    get().triggerAutosave();
  },

  onConnect: (connection) => {
    if (get().isReadOnly) return;
    const newEdge: WorkspaceEdge = {
      id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      source: connection.source,
      target: connection.target,
      animated: true,
      style: { stroke: '#8b5cf6', strokeWidth: 2 },
    };
    
    set({ edges: [...get().edges, newEdge] });
    get().triggerAutosave();
  },

  addNode: (node) => {
    if (get().isReadOnly) return;
    set({ nodes: [...get().nodes, node] });
    get().triggerAutosave();
  },

  updateNodeData: (id, updatedData) => {
    if (get().isReadOnly) return;
    const updatedNodes = get().nodes.map((node) => {
      if (node.id === id) {
        return {
          ...node,
          data: {
            ...node.data,
            ...updatedData,
          },
        };
      }
      return node;
    });
    set({ nodes: updatedNodes });
    get().triggerAutosave();
  },

  deleteNode: (id) => {
    if (get().isReadOnly) return;
    const remainingNodes = get().nodes.filter((node) => node.id !== id);
    // Also remove any connected edges
    const remainingEdges = get().edges.filter(
      (edge) => edge.source !== id && edge.target !== id
    );
    set({
      nodes: remainingNodes,
      edges: remainingEdges,
      selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
    });
    get().triggerAutosave();
  },

  addEdge: (edge) => {
    if (get().isReadOnly) return;
    set({ edges: [...get().edges, edge] });
    get().triggerAutosave();
  },

  deleteEdge: (id) => {
    if (get().isReadOnly) return;
    set({ edges: get().edges.filter((edge) => edge.id !== id) });
    get().triggerAutosave();
  },

  copyNode: (id) => {
    const node = get().nodes.find((n) => n.id === id);
    if (node) {
      set({ copiedNode: node });
    }
  },

  pasteNode: (position) => {
    if (get().isReadOnly || !get().copiedNode) return;
    const baseNode = get().copiedNode!;
    const pastedNode: WorkspaceNode = {
      ...baseNode,
      id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      position: {
        x: position.x,
        y: position.y,
      },
      data: {
        ...baseNode.data,
        label: baseNode.data.label ? `${baseNode.data.label} (Copy)` : 'New Copy',
      },
    };
    set({ nodes: [...get().nodes, pastedNode] });
    get().triggerAutosave();
  },

  fetchWorkspaceData: async (slugOrId, isSlug = false) => {
    set({ saveStatus: 'idle' });
    try {
      const url = isSlug
        ? `/api/workspaces/slug/${slugOrId}`
        : `/api/workspaces/${slugOrId}`;
      const res = await axios.get(url);
      const { workspace, nodes, edges, comments, suggestions } = res.data;
      
      set({
        workspace,
        nodes: nodes || [],
        edges: edges || [],
        comments: comments || [],
        suggestions: suggestions || [],
      });
      return workspace;
    } catch (err) {
      console.error('Error fetching workspace:', err);
      return null;
    }
  },

  autosaveWorkspace: async () => {
    const { workspace, nodes, edges } = get();
    if (!workspace) return;

    set({ saveStatus: 'saving' });
    try {
      // Save nodes and edges in parallel
      await Promise.all([
        axios.post(`/api/workspaces/${workspace.id}/nodes`, { nodes }),
        axios.post(`/api/workspaces/${workspace.id}/edges`, { edges }),
      ]);
      set({ saveStatus: 'saved' });
    } catch (err) {
      console.error('Autosave failed:', err);
      set({ saveStatus: 'error' });
    }
  },

  // Helper trigger that applies the 1.5s debouncing
  triggerAutosave: () => {
    if (get().isReadOnly) return;
    set({ saveStatus: 'saving' });

    if (autosaveTimeout) {
      clearTimeout(autosaveTimeout);
    }

    autosaveTimeout = setTimeout(() => {
      get().autosaveWorkspace();
    }, 1500); // 1.5 seconds debounce
  },
} as any));
