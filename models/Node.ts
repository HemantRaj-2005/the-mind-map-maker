import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INodeDocument extends Document {
  nodeId: string; // The React Flow ID, e.g. "node-1"
  workspaceId: mongoose.Types.ObjectId;
  type: string;
  position: {
    x: number;
    y: number;
  };
  data: {
    label?: string;
    color?: string;
    textColor?: string;
    fontSize?: number;
    content?: string;
    language?: string;
    method?: string;
    url?: string;
    status?: string;
    shape?: string;
    width?: number;
    height?: number;
    rotation?: number;
    zIndex?: number;
  };
  width?: number;
  height?: number;
  parentId?: string;
}

const NodeSchema = new Schema<INodeDocument>(
  {
    nodeId: { type: String, required: true, index: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    type: { type: String, required: true },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
    data: {
      label: { type: String, default: '' },
      color: { type: String, default: '' },
      textColor: { type: String, default: '' },
      fontSize: { type: Number },
      content: { type: String, default: '' },
      language: { type: String, default: '' },
      method: { type: String, default: '' },
      url: { type: String, default: '' },
      status: { type: String, default: '' },
      shape: { type: String, default: '' },
      width: { type: Number },
      height: { type: Number },
      rotation: { type: Number },
      zIndex: { type: Number },
    },
    width: { type: Number },
    height: { type: Number },
    parentId: { type: String, default: null },
  },
  { timestamps: true }
);

// Add compound index for quick checks/upserts
NodeSchema.index({ workspaceId: 1, nodeId: 1 }, { unique: true });

const Node: Model<INodeDocument> =
  mongoose.models.Node || mongoose.model<INodeDocument>('Node', NodeSchema);

export default Node;
