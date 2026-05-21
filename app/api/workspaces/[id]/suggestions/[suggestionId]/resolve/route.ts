import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Suggestion from '@/models/Suggestion';
import Workspace from '@/models/Workspace';
import Node from '@/models/Node';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string; suggestionId: string }> }
) {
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
    const { action } = await req.json();

    if (action !== 'accept' && action !== 'reject') {
      return NextResponse.json({ error: 'Invalid action. Must be accept or reject' }, { status: 400 });
    }

    const suggestion = await Suggestion.findById(params.suggestionId);
    if (!suggestion) {
      return NextResponse.json({ error: 'Suggestion not found' }, { status: 404 });
    }

    const workspace = await Workspace.findById(suggestion.workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Only owner/collaborator can accept/reject suggestions
    const isOwner = workspace.owner.toString() === decoded.userId;
    const isCollaborator = workspace.collaborators.some(c => c.toString() === decoded.userId);

    if (!isOwner && !isCollaborator) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    suggestion.status = action === 'accept' ? 'accepted' : 'rejected';
    await suggestion.save();

    let updatedNode = null;

    if (action === 'accept') {
      // Find the node and apply the visual suggestions
      const node = await Node.findOne({ workspaceId: workspace._id, nodeId: suggestion.nodeId });
      if (node) {
        if (suggestion.suggestedChange.label) {
          node.data.label = suggestion.suggestedChange.label;
        }
        if (suggestion.suggestedChange.content) {
          node.data.content = suggestion.suggestedChange.content;
        }
        if (suggestion.suggestedChange.color) {
          node.data.color = suggestion.suggestedChange.color;
        }
        
        await node.save();
        updatedNode = node;
      }
    }

    return NextResponse.json({
      message: `Suggestion ${action}ed successfully`,
      suggestion,
      node: updatedNode
    });

  } catch (err: any) {
    console.error('Resolve suggestion error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
