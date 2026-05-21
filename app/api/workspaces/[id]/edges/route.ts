import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Workspace from '@/models/Workspace';
import Edge from '@/models/Edge';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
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
    const { edges } = await req.json();

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const isOwner = workspace.owner.toString() === decoded.userId;
    const isCollaborator = workspace.collaborators.some(c => c.toString() === decoded.userId);

    if (!isOwner && !isCollaborator) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Overwrite the existing edges for this workspace
    await Edge.deleteMany({ workspaceId });
    
    if (edges && edges.length > 0) {
      const dbEdges = edges.map((e: any) => ({
        edgeId: e.id,
        workspaceId,
        source: e.source,
        target: e.target,
        type: e.type || 'default',
        animated: !!e.animated,
        label: e.label || '',
        style: e.style || {}
      }));

      await Edge.insertMany(dbEdges);
    }

    return NextResponse.json({ message: 'Edges synchronized successfully' });

  } catch (err: any) {
    console.error('Edge synchronization error details:', err.message, err.stack);
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
