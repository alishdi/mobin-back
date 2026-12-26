import { Schema } from 'mongoose';
export const PriceHistorySchema = new Schema({
  carModel: { type: Schema.Types.ObjectId, ref: 'CarModel', required: true, index: true },
  identifier: { type: String, required: true, index: true },
  previousPrice: { type: Number, required: true, min: 0 },
  newPrice: { type: Number, required: true, min: 0 },
  source: { type: String, enum: ['mobin', 'external', 'external-api', 'external-bulk-sync', 'admin-panel'], default: 'external', index: true },
  changedBy: { type: String, default: 'system', index: true },
  changedAt: { type: Date, default: Date.now, index: true },
}, { versionKey: false });
PriceHistorySchema.index({ carModel: 1, changedAt: -1 });
