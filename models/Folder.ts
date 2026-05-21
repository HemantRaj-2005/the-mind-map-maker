import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFolderDocument extends Document {
  name: string;
  ownerId: mongoose.Types.ObjectId;
  workspaces: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const FolderSchema = new Schema<IFolderDocument>(
  {
    name: { type: String, required: true, trim: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    workspaces: [{ type: Schema.Types.ObjectId, ref: 'Workspace' }],
  },
  { timestamps: true }
);

FolderSchema.index({ ownerId: 1, name: 1 }, { unique: true });

const Folder: Model<IFolderDocument> =
  mongoose.models.Folder || mongoose.model<IFolderDocument>('Folder', FolderSchema);

export default Folder;
