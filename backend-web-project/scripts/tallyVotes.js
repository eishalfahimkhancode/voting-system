require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const { ethers } = require('ethers');

// Secret Key for Vote Decryption
const ENCRYPTION_KEY = process.env.VOTE_ENCRYPTION_KEY || '12345678901234567890123456789012'; // 32 bytes

function decryptVote(encryptedData) {
  try {
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts.shift(), 'hex');
    const encryptedText = Buffer.from(parts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (error) {
    console.error("Decryption failed for a vote payload:", error.message);
    return null;
  }
}

async function runTally() {
  console.log("🔒 Starting Secure Vote Tallying Process...\n");
  
  // 1. Connect to Database
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/karachi_voting');
    console.log("✅ Connected to MongoDB.");
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  }

  // NOTE: In a fully decentralized setup, we would fetch the encrypted payloads directly from the Smart Contract using ethers.js
  // Example: 
  // const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
  // const encryptedPayloads = await contract.getAllVotes();
  // For this hybrid architecture, we will pull the encrypted payloads stored securely in our DB.

  try {
    // 2. Fetch all votes
    const votes = await Vote.find({ encryptedPayload: { $exists: true, $ne: null } });
    console.log(`📥 Retrieved ${votes.length} encrypted votes from the vault.`);

    // 3. Reset all candidate vote counts to 0 before tallying to ensure no double counting
    await Candidate.updateMany({}, { voteCount: 0 });
    console.log("🔄 Candidate vote counts reset to 0.\n");

    const tally = {};

    // 4. Decrypt and Tally
    let validVotes = 0;
    for (let i = 0; i < votes.length; i++) {
      const payload = votes[i].encryptedPayload;
      const candidateId = decryptVote(payload);

      if (candidateId) {
        validVotes++;
        tally[candidateId] = (tally[candidateId] || 0) + 1;
      }
    }

    console.log(`🔓 Successfully decrypted ${validVotes} valid votes.\n`);

    // 5. Update Candidates in DB
    console.log("📊 Finalizing Election Results:");
    const candidateIds = Object.keys(tally);
    for (const id of candidateIds) {
      const candidate = await Candidate.findByIdAndUpdate(id, { voteCount: tally[id] }, { new: true });
      if (candidate) {
        console.log(` - ${candidate.name} (${candidate.partyName}): ${tally[id]} votes`);
      }
    }

    console.log("\n🎉 Tallying Complete. Results are now available on the public dashboard.");
  } catch (err) {
    console.error("❌ Error during tallying:", err);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
}

runTally();
