const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const Admin = require('../models/Admin');

// @desc    Get dashboard analytics
// @route   GET /api/admin/dashboard
// @access  Admin
exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalVotes = await Vote.countDocuments();
    const totalCandidates = await Candidate.countDocuments({ isActive: true });
    const votersParticipated = await User.countDocuments({ hasVoted: true });
    const participationRate = totalUsers > 0 ? ((votersParticipated / totalUsers) * 100).toFixed(1) : 0;

    // Recent votes (last 10) — candidate details are hidden for voter privacy
    const recentVotes = await Vote.find()
      .populate('voter', 'fullName')
      .sort({ timestamp: -1 })
      .limit(10);

    const recentVoteSummary = recentVotes.map((vote) => ({
      id: vote._id,
      voterName: vote.voter?.fullName || 'Anonymous Voter',
      time: vote.timestamp
    }));

    // Votes per candidate
    const candidateResults = await Candidate.find({ isActive: true })
      .select('name partyName voteCount partyColor electionSymbol')
      .sort({ voteCount: -1 });

    // Votes per day (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const dailyVotes = await Vote.aggregate([
      { $match: { timestamp: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Recent registrations
    const recentUsers = await User.find()
      .select('fullName cnic email hasVoted registeredAt')
      .sort({ registeredAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalVotes,
        totalCandidates,
        votersParticipated,
        participationRate
      },
      candidateResults,
      recentVotes: recentVoteSummary,
      dailyVotes,
      recentUsers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
exports.getAllUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { cnic: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const safeUsers = users.map((user) => {
      const raw = user.toObject();
      delete raw.votedFor;
      delete raw.password;
      return raw;
    });

    res.json({ success: true, total, page: Number(page), users: safeUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Block/Unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Admin
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      isBlocked: user.isBlocked
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Admin
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
