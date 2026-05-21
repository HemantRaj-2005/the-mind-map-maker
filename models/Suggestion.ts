import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISuggestionDocument extends Document {
  workspaceId: mongoose.Types.ObjectId;
  nodeId: string;
  authorName: string;
  authorId?: mongoose.Types.ObjectId;
  suggestedChange: {
    label?: string;
    content?: string;
    color?: string;
  };
  type: 'edit' | 'add' | 'remove';
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const SuggestionSchema = new Schema<ISuggestionDocument>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    nodeId: { type: String, required: true, index: true },
    authorName: { type: String, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    suggestedChange: {
      label: { type: String },
      content: { type: String },
      color: { type: String },
    },
    type: { type: String, enum: ['edit', 'add', 'remove'], default: 'edit' },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending', index: true },
  },
  { timestamps: true }
);

const Suggestion: Model<ISuggestionDocument> =
  mongoose.models.Suggestion || mongoose.model<ISuggestionDocument>('Suggestion', SuggestionSchema);

export default Suggestion;
