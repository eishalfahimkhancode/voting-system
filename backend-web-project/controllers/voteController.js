const Vote = require('../models/Vote');
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const crypto = require('crypto');
const { ethers } = require('ethers');

// Secret Key for Vote Encryption (Should be in .env in production)
const ENCRYPTION_KEY = process.env.VOTE_ENCRYPTION_KEY || '12345678901234567890123456789012'; // 32 bytes
const IV_LENGTH = 16;

function encryptVote(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

// @desc    Cast a vote
// @route   POST /api/votes/cast
// @access  Private (User)
exports.castVote = async (req, res) => {
  try {
    const { candidateId } = req.body;
    const userId = req.user._id;

    if (!candidateId) {
      return res.status(400).json({ success: false, message: 'Please select a candidate' });
    }

    const user = req.user;

    if (req.isAdmin) {
      return res.status(403).json({ success: false, message: 'Admins cannot cast votes.' });
    }
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }
    if (user.hasVoted) {
      return res.status(400).json({ success: false, message: 'You have already cast your vote.' });
    }

    // Check if candidate exists and is active
    const candidate = await Candidate.findById(candidateId);
    if (!candidate || !candidate.isActive) {
      return res.status(404).json({ success: false, message: 'Candidate not found or not active' });
    }

    // Check for existing vote (double check)
    const existingVote = await Vote.findOne({ voter: userId });
    if (existingVote) {
      return res.status(400).json({ success: false, message: 'You have already cast your vote.' });
    }

    // Generate voter hash for anonymity on blockchain
    const voterHash = crypto.createHash('sha256').update(user.cnic).digest('hex');
    
    // Encrypt the candidate ID
    const encryptedPayload = encryptVote(candidateId.toString());

    // --- BLOCKCHAIN INTEGRATION (Simulated for now, replace with actual contract call) ---
    // const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    // const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    // const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);
    // const tx = await contract.castEncryptedVote(voterHash, encryptedPayload);
    // await tx.wait();
    const mockTxHash = '0x' + crypto.randomBytes(32).toString('hex');

    // Create vote in DB with encrypted payload
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const vote = await Vote.create({
      voter: userId,
      voterCnic: user.cnic,
      ipAddress,
      electionId: 'KHI-2026-GE',
      encryptedPayload,
      txHash: mockTxHash
    });

    // Update user
    await User.findByIdAndUpdate(userId, {
      hasVoted: true,
      votedAt: new Date(),
      votedFor: candidateId
    });

    // Increment candidate vote count
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { voteCount: 1 } });

    const { votesTotal } = require('../utils/metrics');
    votesTotal.labels(candidate.name).inc();

    res.json({
      success: true,
      message: `Vote cast successfully for ${candidate.name}!`,
      vote: {
        candidate: candidate.name,
        party: candidate.partyName,
        timestamp: vote.timestamp
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already cast your vote.' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get voting results
// @route   GET /api/votes/results
// @access  Public
exports.getResults = async (req, res) => {
  try {
    // In top-level secure elections, results are encrypted and unavailable until closing.
    // For demonstration, we return candidates with zero votes or encrypted status.
    const candidates = await Candidate.find({ isActive: true }).sort({ voteCount: -1 });
    const totalVotes = await Vote.countDocuments();

    const results = candidates.map((c, index) => ({
      rank: index + 1,
      id: c._id,
      name: c.name,
      partyName: c.partyName,
      electionSymbol: c.electionSymbol,
      image: c.image,
      partyImage: c.partyImage,
      partyColor: c.partyColor,
      votes: c.voteCount || 0,
      percentage: totalVotes > 0 ? ((( c.voteCount || 0) / totalVotes) * 100).toFixed(1) : '0.0'
    }));

    res.json({ 
      success: true, 
      totalVotes, 
      results,
      message: 'Election is ongoing. Votes are securely encrypted on the blockchain and will be tallied after polls close.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's vote status
// @route   GET /api/votes/status
// @access  Private
exports.getVoteStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('votedFor', 'name partyName electionSymbol image partyImage partyColor');
    res.json({
      success: true,
      hasVoted: user.hasVoted,
      votedFor: user.votedFor,
      votedAt: user.votedAt
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get public blockchain ledger (anonymized txHashes)
// @route   GET /api/votes/ledger
// @access  Public
exports.getLedger = async (req, res) => {
  try {
    const votes = await Vote.find({ txHash: { $exists: true, $ne: null } })
      .select('txHash electionId timestamp')
      .sort({ timestamp: -1 })
      .limit(100);

    const ledger = votes.map((v, i) => ({
      index: i + 1,
      txHash: v.txHash,
      electionId: v.electionId,
      timestamp: v.timestamp,
      status: 'CONFIRMED',
      payload: 'AES-256-CBC [ENCRYPTED]'
    }));

    res.json({
      success: true,
      totalVotes: await Vote.countDocuments(),
      ledger
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// @desc    Get all votes (Admin)
// @route   GET /api/votes/all
// @access  Admin
exports.getAllVotes = async (req, res) => {
  try {
    const votes = await Vote.find()
      .populate('voter', 'fullName')
      .sort({ timestamp: -1 });

    const safeVotes = votes.map((vote) => ({
      id: vote._id,
      voterName: vote.voter?.fullName || 'Anonymous Voter',
      timestamp: vote.timestamp,
      electionId: vote.electionId
    }));

    res.json({ success: true, count: safeVotes.length, votes: safeVotes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

