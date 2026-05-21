import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Workspace from '@/models/Workspace';
import Node from '@/models/Node';
import Edge from '@/models/Edge';
import Comment from '@/models/Comment';
import Suggestion from '@/models/Suggestion';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    await connectToDatabase();
    const { slug } = params;

    const workspace = await Workspace.findOne({ slug });
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const workspaceId = workspace._id;

    // Permissions check
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    const decoded = token ? verifyAccessToken(token) : null;
    const userId = decoded?.userId;

    const isOwner = userId && workspace.owner.toString() === userId;
    const isCollaborator = userId && workspace.collaborators.some(c => c.toString() === userId);
    const isPublic = workspace.visibility === 'public';

    if (!isPublic && !isOwner && !isCollaborator) {
      return NextResponse.json({ error: 'Access denied. This workspace is private.' }, { status: 403 });
    }

    // Fetch related canvas details
    const [nodes, edges, comments, suggestions] = await Promise.all([
      Node.find({ workspaceId }),
      Edge.find({ workspaceId }),
      Comment.find({ workspaceId, resolved: false }),
      Suggestion.find({ workspaceId, status: 'pending' })
    ]);

    // Format fields
    const formattedNodes = nodes.map(n => ({
      id: n.nodeId,
      type: n.type,
      position: n.position,
      data: n.data,
      width: n.width,
      height: n.height,
      parentId: n.parentId
    }));

    const formattedEdges = edges.map(e => ({
      id: e.edgeId,
      source: e.source,
      target: e.target,
      type: e.type,
      animated: e.animated,
      label: e.label,
      style: e.style
    }));

    const formattedComments = comments.map(c => ({
      id: c._id.toString(),
      workspaceId: c.workspaceId.toString(),
      nodeId: c.nodeId,
      authorName: c.authorName,
      text: c.text,
      position: c.position,
      replies: c.replies.map(r => ({
        id: r.id,
        authorName: r.authorName,
        text: r.text,
        createdAt: r.createdAt.toISOString()
      })),
      upvotes: c.upvotes,
      resolved: c.resolved,
      createdAt: c.createdAt.toISOString()
    }));

    const formattedSuggestions = suggestions.map(s => ({
      id: s._id.toString(),
      workspaceId: s.workspaceId.toString(),
      nodeId: s.nodeId,
      authorName: s.authorName,
      suggestedChange: s.suggestedChange,
      type: s.type,
      status: s.status,
      createdAt: s.createdAt.toISOString()
    }));

    return NextResponse.json({
      workspace: {
        id: workspace._id.toString(),
        title: workspace.title,
        slug: workspace.slug,
        description: workspace.description,
        tags: workspace.tags,
        visibility: workspace.visibility,
        owner: workspace.owner.toString(),
        isArchived: workspace.isArchived,
        isFavorited: workspace.isFavorited,
        createdAt: workspace.createdAt,
        updatedAt: workspace.updatedAt
      },
      nodes: formattedNodes,
      edges: formattedEdges,
      comments: formattedComments,
      suggestions: formattedSuggestions,
      isReadOnly: !isOwner && !isCollaborator // Public visitors are read-only!
    });

  } catch (err: any) {
    console.error('Fetch workspace details by slug error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
