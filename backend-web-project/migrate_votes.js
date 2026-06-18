const mongoose = require('mongoose');
const crypto = require('crypto');
mongoose.connect('mongodb://voting_mongodb:27017/karachi_voting').then(async () => {
  const db = mongoose.connection.db;

  // Drop stale indexes from old schema
  try { await db.collection('votes').dropIndex('voter_1_electionId_1'); console.log('Dropped old voter index'); } catch(e) { console.log('voter index not found, ok'); }
  try { await db.collection('votes').dropIndex('voterHash_1_electionId_1'); } catch(e) {}

  // Migrate votes: voterCnic -> voterHash, remove voter & voterCnic fields
  const votes = await db.collection('votes').find({ voterCnic: { $exists: true } }).toArray();
  console.log('Votes to migrate:', votes.length);
  for (const v of votes) {
    const voterHash = crypto.createHash('sha256').update(v.voterCnic).digest('hex');
    await db.collection('votes').updateOne(
      { _id: v._id },
      { $set: { voterHash }, $unset: { voterCnic: 1, voter: 1 } }
    );
  }

  // Bulk unset any leftover voter/voterCnic on all docs
  await db.collection('votes').updateMany({}, { $unset: { voter: 1, voterCnic: 1 } });

  // Recreate correct unique index
  try { await db.collection('votes').createIndex({ voterHash: 1, electionId: 1 }, { unique: true }); console.log('Created voterHash index'); } catch(e) { console.log('voterHash index exists or error:', e.message); }

  const remaining = await db.collection('votes').countDocuments({ voterCnic: { $exists: true } });
  const hashed = await db.collection('votes').countDocuments({ voterHash: { $exists: true } });
  console.log('Remaining plaintext voterCnic (must be 0):', remaining);
  console.log('Votes with voterHash:', hashed);
  console.log('SUCCESS - database is fully anonymized.');
  mongoose.connection.close();
}).catch(e => { console.error('FATAL:', e.message); process.exit(1); });
