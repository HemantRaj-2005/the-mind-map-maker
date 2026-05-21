import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Workspace from '@/models/Workspace';
import Node from '@/models/Node';
import Edge from '@/models/Edge';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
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
    
    // Fetch all workspaces where user is the owner or a collaborator, not archived
    const workspaces = await Workspace.find({
      $or: [
        { owner: decoded.userId },
        { collaborators: decoded.userId }
      ],
      isArchived: false
    }).sort({ updatedAt: -1 });

    const formatted = workspaces.map(ws => ({
      id: ws._id.toString(),
      title: ws.title,
      slug: ws.slug,
      description: ws.description,
      tags: ws.tags,
      visibility: ws.visibility,
      owner: ws.owner.toString(),
      collaborators: ws.collaborators.map(c => c.toString()),
      folderId: ws.folderId ? ws.folderId.toString() : null,
      isArchived: ws.isArchived,
      isFavorited: ws.isFavorited,
      createdAt: ws.createdAt,
      updatedAt: ws.updatedAt
    }));

    return NextResponse.json({ workspaces: formatted });

  } catch (err: any) {
    console.error('Fetch workspaces error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

    const { title, description, tags, visibility, folderId, template } = await req.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    await connectToDatabase();

    // Auto-generate URL slug
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    if (!baseSlug) baseSlug = 'untitled-workspace';

    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await Workspace.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const workspace = await Workspace.create({
      title,
      slug: uniqueSlug,
      description: description || '',
      tags: tags || [],
      visibility: visibility || 'private',
      owner: decoded.userId,
      collaborators: [],
      folderId: folderId || null,
      isArchived: false,
      isFavorited: false
    });

    // Handle Template initializations
    if (template === 'system-design') {
      await Node.create({
        nodeId: 'node-sys-1',
        workspaceId: workspace._id,
        type: 'apiBlock',
        position: { x: 100, y: 150 },
        data: { label: 'GET /api/users', method: 'GET', url: '/api/users', status: '200 OK' }
      });
      await Node.create({
        nodeId: 'node-sys-2',
        workspaceId: workspace._id,
        type: 'aiAgent',
        position: { x: 450, y: 140 },
        data: { label: 'Auth LLM Evaluator', content: 'Evaluates requests for SQL injection or malicious patterns.' }
      });
      await Edge.create({
        edgeId: 'edge-sys-1',
        workspaceId: workspace._id,
        source: 'node-sys-1',
        target: 'node-sys-2',
        animated: true
      });
    } else if (template === 'mindmap') {
      await Node.create({
        nodeId: 'node-mind-1',
        workspaceId: workspace._id,
        type: 'mindMapNode',
        position: { x: 250, y: 200 },
        data: { label: 'Core Product Concept', color: 'purple' }
      });
      await Node.create({
        nodeId: 'node-mind-2',
        workspaceId: workspace._id,
        type: 'mindMapNode',
        position: { x: 50, y: 200 },
        data: { label: 'Frontend UI', color: 'blue' }
      });
      await Node.create({
        nodeId: 'node-mind-3',
        workspaceId: workspace._id,
        type: 'mindMapNode',
        position: { x: 450, y: 200 },
        data: { label: 'Backend Database', color: 'pink' }
      });
      await Edge.create({
        edgeId: 'edge-mind-1',
        workspaceId: workspace._id,
        source: 'node-mind-1',
        target: 'node-mind-2'
      });
      await Edge.create({
        edgeId: 'edge-mind-2',
        workspaceId: workspace._id,
        source: 'node-mind-1',
        target: 'node-mind-3'
      });
    }

    return NextResponse.json({
      message: 'Workspace created successfully',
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
    }, { status: 201 });

  } catch (err: any) {
    console.error('Create workspace error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
