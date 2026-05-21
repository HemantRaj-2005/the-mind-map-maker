import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Comment from '@/models/Comment';
import { verifyAccessToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string; commentId: string }> }
) {
  const params = await props.params;
  try {
    await connectToDatabase();
    const { text, authorName } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    const comment = await Comment.findById(params.commentId);
    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    const decoded = token ? verifyAccessToken(token) : null;
    
    let finalAuthor = authorName || 'Anonymous Reply';
    let authorId = null;

    if (decoded) {
      authorId = decoded.userId;
      finalAuthor = decoded.username;
    }

    const reply = {
      id: `reply-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      authorName: finalAuthor,
      authorId: authorId ? (authorId as any) : null,
      text,
      createdAt: new Date()
    };

    comment.replies.push(reply);
    await comment.save();

    return NextResponse.json({
      message: 'Reply added successfully',
      comment: {
        id: comment._id.toString(),
        workspaceId: comment.workspaceId.toString(),
        nodeId: comment.nodeId,
        authorName: comment.authorName,
        text: comment.text,
        position: comment.position,
        replies: comment.replies.map(r => ({
          id: r.id,
          authorName: r.authorName,
          text: r.text,
          createdAt: r.createdAt.toISOString()
        })),
        upvotes: comment.upvotes,
        resolved: comment.resolved,
        createdAt: comment.createdAt.toISOString()
      }
    });

  } catch (err: any) {
    console.error('Comment reply error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
