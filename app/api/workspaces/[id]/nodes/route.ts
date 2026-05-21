import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Workspace from '@/models/Workspace';
import Node from '@/models/Node';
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
    const { nodes } = await req.json();

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const isOwner = workspace.owner.toString() === decoded.userId;
    const isCollaborator = workspace.collaborators.some(c => c.toString() === decoded.userId);

    if (!isOwner && !isCollaborator) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Overwrite the existing nodes for this workspace (Clean synchronization)
    await Node.deleteMany({ workspaceId });
    
    if (nodes && nodes.length > 0) {
      const dbNodes = nodes.map((n: any) => ({
        nodeId: n.id,
        workspaceId,
        type: n.type || 'textBlock',
        position: n.position || { x: 0, y: 0 },
        data: n.data || {},
        width: n.width,
        height: n.height,
        parentId: n.parentId
      }));

      await Node.insertMany(dbNodes);
    }

    return NextResponse.json({ message: 'Nodes synchronized successfully' });

  } catch (err: any) {
    console.error('Node synchronization error details:', err.message, err.stack);
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
