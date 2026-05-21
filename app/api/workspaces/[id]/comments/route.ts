import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Comment from '@/models/Comment';
import Workspace from '@/models/Workspace';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await connectToDatabase();
    const workspaceId = params.id;
    const { text, position, nodeId, authorName } = await req.json();

    if (!text || !position) {
      return NextResponse.json({ error: 'Missing comment text or position' }, { status: 400 });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Identify user if logged in
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    const decoded = token ? verifyAccessToken(token) : null;
    
    let finalAuthor = authorName || 'Anonymous User';
    let authorId: string | undefined = undefined;

    if (decoded) {
      authorId = decoded.userId;
      finalAuthor = decoded.username;
    }

    const comment = await Comment.create({
      workspaceId,
      nodeId: nodeId || null,
      authorName: finalAuthor,
      authorId: authorId || undefined,
      text,
      position,
      replies: [],
      upvotes: 0,
      resolved: false
    });

    return NextResponse.json({
      message: 'Comment created successfully',
      comment: {
        id: comment._id.toString(),
        workspaceId: comment.workspaceId.toString(),
        nodeId: comment.nodeId,
        authorName: comment.authorName,
        text: comment.text,
        position: comment.position,
        replies: [],
        upvotes: comment.upvotes,
        resolved: comment.resolved,
        createdAt: comment.createdAt.toISOString()
      }
    }, { status: 201 });

  } catch (err: any) {
    console.error('Create comment error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
