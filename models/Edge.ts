import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEdgeDocument extends Document {
  edgeId: string; // React Flow ID
  workspaceId: mongoose.Types.ObjectId;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
  label?: string;
  style?: Record<string, string | number>;
}

const EdgeSchema = new Schema<IEdgeDocument>(
  {
    edgeId: { type: String, required: true, index: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    type: { type: String, default: 'default' },
    animated: { type: Boolean, default: false },
    label: { type: String, default: '' },
    style: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

EdgeSchema.index({ workspaceId: 1, edgeId: 1 }, { unique: true });

const Edge: Model<IEdgeDocument> =
  mongoose.models.Edge || mongoose.model<IEdgeDocument>('Edge', EdgeSchema);

export default Edge;
