import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWorkspaceDocument extends Document {
  title: string;
  slug: string;
  description?: string;
  tags: string[];
  visibility: 'private' | 'public' | 'collaborator';
  owner: mongoose.Types.ObjectId;
  collaborators: mongoose.Types.ObjectId[];
  folderId?: mongoose.Types.ObjectId;
  isArchived: boolean;
  isFavorited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceSchema = new Schema<IWorkspaceDocument>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    tags: [{ type: String }],
    visibility: {
      type: String,
      enum: ['private', 'public', 'collaborator'],
      default: 'private',
    },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    collaborators: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    folderId: { type: Schema.Types.ObjectId, ref: 'Folder', default: null, index: true },
    isArchived: { type: Boolean, default: false },
    isFavorited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Workspace: Model<IWorkspaceDocument> =
  mongoose.models.Workspace || mongoose.model<IWorkspaceDocument>('Workspace', WorkspaceSchema);

export default Workspace;
