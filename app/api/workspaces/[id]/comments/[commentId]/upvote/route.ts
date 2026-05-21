import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Comment from '@/models/Comment';

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string; commentId: string }> }
) {
  const params = await props.params;
  try {
    await connectToDatabase();
    const comment = await Comment.findById(params.commentId);
    
    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    comment.upvotes = (comment.upvotes || 0) + 1;
    await comment.save();

    return NextResponse.json({ upvotes: comment.upvotes });

  } catch (err: any) {
    console.error('Comment upvote error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
