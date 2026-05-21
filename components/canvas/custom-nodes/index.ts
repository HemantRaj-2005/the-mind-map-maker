import TextNode from './text-node';
import StickyNode from './sticky-node';
import MarkdownNode from './markdown-node';
import CodeNode from './code-node';
import ShapeNode from './shape-node';
import ApiNode from './api-node';
import AiNode from './ai-node';
import MindMapNode from './mindmap-node';

export const nodeTypes = {
  textBlock: TextNode,
  stickyNote: StickyNode,
  markdownCard: MarkdownNode,
  codeBlock: CodeNode,
  shapeNode: ShapeNode,
  apiBlock: ApiNode,
  aiAgent: AiNode,
  mindMapNode: MindMapNode,
};
