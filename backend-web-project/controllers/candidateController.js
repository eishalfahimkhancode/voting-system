const Candidate = require('../models/Candidate');

// @desc    Get all candidates
// @route   GET /api/candidates
// @access  Public
exports.getCandidates = async (req, res) => {
  try {
    const { search, active } = req.query;
    let query = {};

    if (active === 'true') query.isActive = true;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { partyName: { $regex: search, $options: 'i' } },
        { electionSymbol: { $regex: search, $options: 'i' } }
      ];
    }

    const candidates = await Candidate.find(query).sort({ name: 1 });
    
    // Mask vote counts for public API
    const maskedCandidates = candidates.map(c => {
      const doc = c.toObject();
      delete doc.voteCount;
      return doc;
    });

    res.json({ success: true, count: maskedCandidates.length, candidates: maskedCandidates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single candidate
// @route   GET /api/candidates/:id
// @access  Public
exports.getCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }
    const doc = candidate.toObject();
    delete doc.voteCount;
    res.json({ success: true, candidate: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create candidate (Admin only)
// @route   POST /api/candidates
// @access  Admin
exports.createCandidate = async (req, res) => {
  try {
    const { name, partyName, electionSymbol, description, constituency, partyColor } = req.body;
    const image = req.files?.image ? `/uploads/${req.files.image[0].filename}` : '';
    const partyImage = req.files?.partyImage ? `/uploads/${req.files.partyImage[0].filename}` : '';

    const candidate = await Candidate.create({
      name, partyName, electionSymbol, description, constituency, partyColor, image, partyImage
    });

    res.status(201).json({ success: true, message: 'Candidate added successfully', candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update candidate (Admin only)
// @route   PUT /api/candidates/:id
// @access  Admin
exports.updateCandidate = async (req, res) => {
  try {
    const { name, partyName, electionSymbol, description, constituency, partyColor, isActive } = req.body;
    let updateData = { name, partyName, electionSymbol, description, constituency, partyColor, isActive };

    if (req.files?.image) {
      updateData.image = `/uploads/${req.files.image[0].filename}`;
    }
    if (req.files?.partyImage) {
      updateData.partyImage = `/uploads/${req.files.partyImage[0].filename}`;
    }

    // Remove undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    const candidate = await Candidate.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    res.json({ success: true, message: 'Candidate updated successfully', candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete candidate (Admin only)
// @route   DELETE /api/candidates/:id
// @access  Admin
exports.deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }
    res.json({ success: true, message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
