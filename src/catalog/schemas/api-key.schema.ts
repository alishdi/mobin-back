import { Schema, Document } from 'mongoose';
import * as crypto from 'crypto';

export interface ApiKeyDocument extends Document {
  name: string;
  keyPrefix: string;
  keyHash: string;
  scopes: string[];
  isActive: boolean;
  expiresAt?: Date | null;
  lastUsedAt?: Date | null;
  lastIp?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const ApiKeySchema = new Schema<ApiKeyDocument>(
  {
    name: { type: String, required: true, trim: true },
    keyPrefix: { type: String, required: true, trim: true },
    keyHash: { type: String, required: true, unique: true, index: true },
    scopes: { type: [String], default: ['catalog:write', 'catalog:read'] },
    isActive: { type: Boolean, default: true, index: true },
    expiresAt: { type: Date, default: null },
    lastUsedAt: { type: Date, default: null },
    lastIp: { type: String, default: '' },
  },
  { timestamps: true },
);

export function hashApiKey(rawKey: string): string {
  return crypto.createHash('sha256').update(rawKey.trim()).digest('hex');
}

export function generateApiKeyPair() {
  const plainKey = `mk_live_${crypto.randomBytes(24).toString('hex')}`;
  const keyPrefix = plainKey.slice(0, 15);
  const keyHash = hashApiKey(plainKey);
  return { plainKey, keyPrefix, keyHash };
}