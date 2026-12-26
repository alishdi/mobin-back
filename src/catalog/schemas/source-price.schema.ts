import { Schema } from 'mongoose';

export const SourcePriceSchema = new Schema({
  carModel: { type: Schema.Types.ObjectId, ref: 'CarModel', required: true, index: true },
  source: { type: String, enum: ['mobin', 'external'], required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, enum: ['TOMAN'], default: 'TOMAN', required: true },
  updatedBy: { type: String, default: 'system' },
  updatedAt: { type: Date, default: Date.now },
}, { versionKey: false });
SourcePriceSchema.index({ carModel: 1, source: 1 }, { unique: true, name: 'uniq_carModel_source_price' });
SourcePriceSchema.index({ source: 1, updatedAt: -1 }, { name: 'source_updatedAt_desc' });
