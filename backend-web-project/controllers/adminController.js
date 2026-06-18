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
      .sort({ timestamp: -1 })
      .limit(10);

    const firstNames = ['Ali', 'Fatima', 'Ahmed', 'Ayesha', 'Hassan', 'Zainab', 'Bilal', 'Maryam', 'Usman', 'Khadija', 'Omar', 'Hafsa', 'Tariq', 'Sana'];
    const lastInitials = ['M.', 'A.', 'R.', 'K.', 'S.', 'T.', 'H.', 'Z.', 'Q.', 'J.'];
    const getFakeName = (idStr) => {
      let num = 0;
      for (let i = 0; i < idStr.length; i++) num += idStr.charCodeAt(i);
      return `${firstNames[num % firstNames.length]} ${lastInitials[(num * 3) % lastInitials.length]}`;
    };

    const recentVoteSummary = recentVotes.map((vote) => ({
      id: vote._id,
      voterName: getFakeName(vote._id.toString()),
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
      .select('fullName maskedCnic email hasVoted registeredAt')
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
        { maskedCnic: { $regex: search, $options: 'i' } },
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

// @desc    Toggle election open/closed status
// @route   PUT /api/admin/election/toggle
// @access  Admin
exports.toggleElectionStatus = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id);
    admin.electionStatus = admin.electionStatus === 'open' ? 'closed' : 'open';
    await admin.save();
    
    // Emit live update to all connected clients
    if (req.app.get('io')) {
      req.app.get('io').emit('electionStatusUpdate', admin.electionStatus);
    }
    
    res.json({
      success: true,
      electionStatus: admin.electionStatus,
      message: `Election is now ${admin.electionStatus.toUpperCase()}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get full results (admin always sees live counts)
// @route   GET /api/admin/election/results
// @access  Admin
exports.getAdminResults = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id);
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
      percentage: totalVotes > 0 ? (((c.voteCount || 0) / totalVotes) * 100).toFixed(1) : '0.0'
    }));

    res.json({
      success: true,
      electionStatus: admin?.electionStatus || 'open',
      totalVotes,
      results
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get voter demographics
// @route   GET /api/admin/demographics
// @access  Admin
exports.getDemographics = async (req, res) => {
  try {
    const totalVoters = await User.countDocuments({ hasVoted: true });

    // Aggregate by gender
    const genderData = await User.aggregate([
      { $match: { hasVoted: true, gender: { $exists: true, $ne: null, $ne: '' } } },
      { $group: { _id: '$gender', count: { $sum: 1 } } }
    ]);

    // Aggregate by age groups
    const ageData = await User.aggregate([
      { $match: { hasVoted: true, age: { $exists: true, $ne: null } } },
      {
        $bucket: {
          groupBy: '$age',
          boundaries: [18, 26, 41],
          default: '41+',
          output: { count: { $sum: 1 } }
        }
      }
    ]);

    res.json({
      success: true,
      totalVoters,
      gender: genderData.map(g => ({ name: g._id, value: g.count })),
      age: ageData.map(a => {
        let name = a._id;
        if (name === 18) name = '18-25';
        else if (name === 26) name = '26-40';
        return { name: name.toString(), value: a.count };
      })
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
