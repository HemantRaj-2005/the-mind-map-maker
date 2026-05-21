import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Workspace from '@/models/Workspace';
import Node from '@/models/Node';
import Edge from '@/models/Edge';
import Comment from '@/models/Comment';
import Suggestion from '@/models/Suggestion';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await connectToDatabase();
    const workspaceId = params.id;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Permission Checking
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    const decoded = token ? verifyAccessToken(token) : null;
    const userId = decoded?.userId;

    const isOwner = userId && workspace.owner.toString() === userId;
    const isCollaborator = userId && workspace.collaborators.some(c => c.toString() === userId);
    const isPublic = workspace.visibility === 'public';

    if (!isPublic && !isOwner && !isCollaborator) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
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
      isReadOnly: !isOwner && !isCollaborator // Public readers are read-only!
    });

  } catch (err: any) {
    console.error('Fetch workspace details error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    await connectToDatabase();
    const workspaceId = params.id;
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Must be owner or collaborator to edit metadata
    const isOwner = workspace.owner.toString() === decoded.userId;
    const isCollaborator = workspace.collaborators.some(c => c.toString() === decoded.userId);

    if (!isOwner && !isCollaborator) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const { title, description, tags, visibility, isArchived, isFavorited } = await req.json();

    if (title !== undefined) workspace.title = title;
    if (description !== undefined) workspace.description = description;
    if (tags !== undefined) workspace.tags = tags;
    if (visibility !== undefined) workspace.visibility = visibility;
    if (isArchived !== undefined) workspace.isArchived = isArchived;
    if (isFavorited !== undefined) workspace.isFavorited = isFavorited;

    await workspace.save();

    return NextResponse.json({
      message: 'Workspace updated successfully',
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
      }
    });

  } catch (err: any) {
    console.error('Update workspace error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    await connectToDatabase();
    const workspaceId = params.id;
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    if (workspace.owner.toString() !== decoded.userId) {
      return NextResponse.json({ error: 'Only owners can delete workspaces' }, { status: 403 });
    }

    // Delete workspace and all components cascaded
    await Promise.all([
      Workspace.findByIdAndDelete(workspaceId),
      Node.deleteMany({ workspaceId }),
      Edge.deleteMany({ workspaceId }),
      Comment.deleteMany({ workspaceId }),
      Suggestion.deleteMany({ workspaceId })
    ]);

    return NextResponse.json({ message: 'Workspace deleted successfully' });

  } catch (err: any) {
    console.error('Delete workspace error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
