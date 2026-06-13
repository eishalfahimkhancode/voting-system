const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  voter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate'
  },
  encryptedPayload: {
    type: String,
    description: 'AES Encrypted Candidate ID for Election Secrecy'
  },
  txHash: {
    type: String,
    description: 'Blockchain Transaction Hash'
  },
  voterCnic: {
    type: String,
    required: true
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
voteSchema.index({ voter: 1, electionId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
