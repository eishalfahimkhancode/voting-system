const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  voterHash: {
    type: String,
    required: true,
    description: 'Hashed CNIC of the voter for anonymity'
  },
  encryptedPayload: {
    type: String,
    description: 'AES Encrypted Candidate ID for Election Secrecy'
  },
  txHash: {
    type: String,
    description: 'Blockchain Transaction Hash'
  },
  voterHash: {
    type: String,
    required: true,
    description: 'Hashed CNIC of the voter for anonymity'
  },
  ipAddress: {
    type: String,
    default: ''
  },
  electionId: {
    type: String,
    default: 'KHI-2026-GE'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Prevent duplicate votes
voteSchema.index({ voterHash: 1, electionId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
