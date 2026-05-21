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

    comment.resolved = true;
    await comment.save();

    return NextResponse.json({ message: 'Comment resolved successfully' });

  } catch (err: any) {
    console.error('Comment resolve error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
