import { XYPosition } from '@xyflow/react';

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export type VisibilityType = 'private' | 'public' | 'collaborator';

export interface Workspace {
  id: string;
  title: string;
  slug: string;
  description?: string;
  tags: string[];
  visibility: VisibilityType;
  owner: string; // User ID
  collaborators: string[]; // User IDs
  folderId?: string;
  isArchived: boolean;
  isFavorited: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NodeType =
  | 'textBlock'
  | 'stickyNote'
  | 'markdownCard'
  | 'codeBlock'
  | 'shapeNode'
  | 'apiBlock'
  | 'databaseBlock'
  | 'decisionNode'
  | 'containerNode'
  | 'aiAgent'
  | 'mindMapNode';

export interface CustomNodeData {
  label?: string;
  color?: string; // Hex or tailwind class
  textColor?: string;
  fontSize?: number;
  content?: string; // Rich content / markdown / code
  language?: string; // For code blocks
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'; // For API blocks
  url?: string;
  status?: string; // Active, idle, error
  shape?: 'rectangle' | 'circle' | 'diamond' | 'capsule'; // For shapeNode
  width?: number;
  height?: number;
  rotation?: number;
  zIndex?: number;
}

export interface WorkspaceNode {
  id: string;
  type: NodeType;
  position: XYPosition;
  data: CustomNodeData;
  width?: number;
  height?: number;
  measured?: {
    width?: number;
    height?: number;
  };
  parentId?: string;
  extent?: 'parent' | [number, number][];
}

export interface WorkspaceEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
  label?: string;
  style?: React.CSSProperties;
}

export interface CommentReply {
  id: string;
  authorName: string;
  authorId?: string;
  text: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  workspaceId: string;
  nodeId?: string; // Can be attached to a specific node
  authorName: string;
  authorId?: string; // If registered user
  text: string;
  position: XYPosition; // Coordinates on canvas
  replies: CommentReply[];
  upvotes: number;
  resolved: boolean;
  createdAt: string;
}

export interface Suggestion {
  id: string;
  workspaceId: string;
  nodeId: string; // Attached to a specific node
  authorName: string;
  authorId?: string;
  suggestedChange: {
    label?: string;
    content?: string;
    color?: string;
  };
  type: 'edit' | 'add' | 'remove';
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Folder {
  id: string;
  name: string;
  ownerId: string;
  workspaces: string[]; // Workspace IDs
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  workspaceId?: string;
  action: string; // e.g. 'create', 'update', 'share', 'comment'
  details: string;
  createdAt: string;
}
