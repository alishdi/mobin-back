import 'dotenv/config';
import mongoose from 'mongoose';

/**
 * Compatibility migration for the retired dual-source price experiment.
 * SourcePrice records are deliberately left untouched and are NOT read by the
 * application anymore. CarModel.price is the only public/CEO/admin price.
 * This migration never copies legacy source prices into the canonical price.
 */
async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
  if (!uri) throw new Error('MONGO_URI (or MONGODB_URI) is required');
  await mongoose.connect(uri);
  try {
    const db = mongoose.connection.db;
    if (!db) throw new Error('MongoDB connection is not ready');

    const legacySourcePriceCount = await db.collection('sourceprices').countDocuments({});
    const legacyHistoryCount = await db.collection('pricehistories').countDocuments({
      source: { $in: ['external-api', 'external-bulk-sync', 'external', 'mobin'] },
    });

    console.log('Single-price integration is active. The public website price is CarModel.price.');
    console.log(`Legacy SourcePrice records found: ${legacySourcePriceCount}. They are ignored and were not copied or deleted.`);
    console.log(`Existing price-history records found: ${legacyHistoryCount}. Existing history was preserved.`);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error('Integration pricing compatibility check failed:', error);
  process.exitCode = 1;
});
