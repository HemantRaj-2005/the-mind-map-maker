import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Suggestion from '@/models/Suggestion';
import Workspace from '@/models/Workspace';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await connectToDatabase();
    const workspaceId = params.id;
    const { nodeId, suggestedChange, type, authorName } = await req.json();

    if (!nodeId || !suggestedChange) {
      return NextResponse.json({ error: 'Missing nodeId or suggestedChange details' }, { status: 400 });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    const decoded = token ? verifyAccessToken(token) : null;
    
    let finalAuthor = authorName || 'Visual Contributor';
    let authorId: string | undefined = undefined;

    if (decoded) {
      authorId = decoded.userId;
      finalAuthor = decoded.username;
    }

    const suggestion = await Suggestion.create({
      workspaceId,
      nodeId,
      authorName: finalAuthor,
      authorId: authorId || undefined,
      suggestedChange,
      type: type || 'edit',
      status: 'pending'
    });

    return NextResponse.json({
      message: 'Suggestion submitted successfully',
      suggestion: {
        id: suggestion._id.toString(),
        workspaceId: suggestion.workspaceId.toString(),
        nodeId: suggestion.nodeId,
        authorName: suggestion.authorName,
        suggestedChange: suggestion.suggestedChange,
        type: suggestion.type,
        status: suggestion.status,
        createdAt: suggestion.createdAt.toISOString()
      }
    }, { status: 201 });

  } catch (err: any) {
    console.error('Submit suggestion error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
