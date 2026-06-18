require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');

// Secret Key for Vote Encryption
const ENCRYPTION_KEY = process.env.VOTE_ENCRYPTION_KEY || '12345678901234567890123456789012'; // 32 bytes
const IV_LENGTH = 16;

function encryptVote(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function generateRandomCnic() {
  const part1 = Math.floor(10000 + Math.random() * 90000);
  const part2 = Math.floor(1000000 + Math.random() * 9000000);
  const part3 = Math.floor(1 + Math.random() * 9);
  return `${part1}-${part2}-${part3}`;
}

async function seedVotes() {
  console.log("🌱 Starting Vote Seeder...\n");

  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/karachi_voting');
    console.log("✅ Connected to MongoDB.");

    const candidates = await Candidate.find({ isActive: true });
    
    if (candidates.length === 0) {
      console.log("❌ No active candidates found. Please add candidates before seeding votes.");
      process.exit(1);
    }

    console.log(`📋 Found ${candidates.length} active candidates.`);
    console.log("⚙️ Generating 250 secure, encrypted mock votes...\n");

    const mockVotes = [];

    for (let i = 0; i < 250; i++) {
      // Pick a random candidate
      const randomCandidate = candidates[Math.floor(Math.random() * candidates.length)];
      
      // Encrypt the candidate ID
      const encryptedPayload = encryptVote(randomCandidate._id.toString());
      
      // Generate mock blockchain transaction hash
      const mockTxHash = '0x' + crypto.randomBytes(32).toString('hex');

      // Generate a mock MongoDB ObjectId for the voter
      const mockVoterId = new mongoose.Types.ObjectId();
      const voterCnic = generateRandomCnic();

      const voterHash = crypto.createHash('sha256').update(voterCnic).digest('hex');

      mockVotes.push({
        voterHash: voterHash,
        ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
        electionId: 'KHI-2026-GE',
        encryptedPayload: encryptedPayload,
        txHash: mockTxHash,
        timestamp: new Date(Date.now() - Math.floor(Math.random() * 10000000000))
      });
    }

    await Vote.insertMany(mockVotes);
    
    console.log(`🎉 Successfully seeded 250 encrypted votes into the database!`);
    console.log(`🔒 The votes are currently secure and un-tallied.`);
    console.log(`👉 Run 'node scripts/tallyVotes.js' to decrypt and reveal the results.`);

  } catch (err) {
    console.error("❌ Error seeding votes:", err);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
}

seedVotes();
