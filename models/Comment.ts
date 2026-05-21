import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICommentReply {
  id: string;
  authorName: string;
  authorId?: mongoose.Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface ICommentDocument extends Document {
  workspaceId: mongoose.Types.ObjectId;
  nodeId?: string;
  authorName: string;
  authorId?: mongoose.Types.ObjectId;
  text: string;
  position: {
    x: number;
    y: number;
  };
  replies: ICommentReply[];
  upvotes: number;
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CommentReplySchema = new Schema<ICommentReply>({
  id: { type: String, required: true },
  authorName: { type: String, required: true },
  authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const CommentSchema = new Schema<ICommentDocument>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    nodeId: { type: String, default: null, index: true },
    authorName: { type: String, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    text: { type: String, required: true },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
    replies: [CommentReplySchema],
    upvotes: { type: Number, default: 0 },
    resolved: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const Comment: Model<ICommentDocument> =
  mongoose.models.Comment || mongoose.model<ICommentDocument>('Comment', CommentSchema);

export default Comment;
