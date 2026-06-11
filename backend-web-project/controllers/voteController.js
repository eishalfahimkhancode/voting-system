const Vote = require('../models/Vote');
const User = require('../models/User');
const Candidate = require('../models/Candidate');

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

    // Create vote
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const vote = await Vote.create({
      voter: userId,
      candidate: candidateId,
      voterCnic: user.cnic,
      ipAddress,
      electionId: 'KHI-2026-GE'
    });

    // Update user
    await User.findByIdAndUpdate(userId, {
      hasVoted: true,
      votedFor: candidateId,
      votedAt: new Date()
    });

    // Increment candidate vote count
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { voteCount: 1 } });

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
    const candidates = await Candidate.find({ isActive: true }).sort({ voteCount: -1 });
    const totalVotes = await Vote.countDocuments();

    const results = candidates.map((c, index) => ({
      rank: index + 1,
      id: c._id,
      name: c.name,
      partyName: c.partyName,
      electionSymbol: c.electionSymbol,
      image: c.image,
      partyColor: c.partyColor,
      votes: c.voteCount,
      percentage: totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(1) : 0
    }));

    res.json({ success: true, totalVotes, results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's vote status
// @route   GET /api/votes/status
// @access  Private
exports.getVoteStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('votedFor', 'name partyName electionSymbol image partyColor');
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
