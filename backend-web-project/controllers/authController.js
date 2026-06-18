const User = require('../models/User');
const Admin = require('../models/Admin');
const { generateToken } = require('../middleware/auth');
const crypto = require('crypto');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { fullName, cnic, phone, email, password, confirmPassword, age, gender, district } = req.body;

    // Validation
    if (!fullName || !cnic || !phone || !email || !password || !confirmPassword || !age || !gender || !district) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // CNIC format validation
    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
    if (!cnicRegex.test(cnic)) {
      return res.status(400).json({ success: false, message: 'CNIC must be in format: XXXXX-XXXXXXX-X' });
    }

    // Check existing CNIC using hash
    const cnicHash = crypto.createHash('sha256').update(cnic).digest('hex');
    const existingCnic = await User.findOne({ cnicHash });
    if (existingCnic) {
      return res.status(400).json({ success: false, message: 'This CNIC is already registered' });
    }

    // Check existing email
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const maskedCnic = cnic.substring(0, 6) + '*******' + cnic.substring(13);
    const user = await User.create({ fullName, cnicHash, maskedCnic, phone, email, password, age, gender, district });
    const token = generateToken(user._id, 'user');

    const { userRegistrationsTotal } = require('../utils/metrics');
    userRegistrationsTotal.inc();

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        maskedCnic: user.maskedCnic,
        email: user.email,
        role: user.role,
        hasVoted: user.hasVoted
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ success: false, message: `${field === 'cnic' ? 'CNIC' : 'Email'} already exists` });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Your account has been blocked. Contact admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, 'user');

    res.json({
      success: true,
      message: `Welcome back, ${user.fullName}!`,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        maskedCnic: user.maskedCnic,
        email: user.email,
        phone: user.phone,
        hasVoted: user.hasVoted,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin login
// @route   POST /api/auth/admin-login
// @access  Public
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const { adminLoginsTotal } = require('../utils/metrics');
    adminLoginsTotal.inc();

    const token = generateToken(admin._id, admin.role);

    res.json({
      success: true,
      message: `Welcome, ${admin.name}!`,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLogin: admin.lastLogin
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    if (req.isAdmin) {
      return res.json({ success: true, user: { ...req.user.toObject(), role: 'admin' }, isAdmin: true });
    }
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }
    res.json({ success: true, user, isAdmin: false });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check if CNIC exists
// @route   POST /api/auth/check-cnic
// @access  Public
exports.checkCnic = async (req, res) => {
  try {
    const { cnic } = req.body;
    if (!cnic) {
      return res.status(400).json({ success: false, message: 'CNIC is required' });
    }
    const cnicHash = crypto.createHash('sha256').update(cnic).digest('hex');
    const user = await User.findOne({ cnicHash });
    if (user) {
      return res.status(400).json({ success: false, message: 'This CNIC is already registered' });
    }
    res.json({ success: true, message: 'CNIC is available' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
