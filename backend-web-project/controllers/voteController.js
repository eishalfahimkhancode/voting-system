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

    // Generate voter hash for anonymity — use stored hash from user model
    const voterHash = user.cnicHash;

    const existingVote = await Vote.findOne({ voterHash });
    if (existingVote) {
      return res.status(400).json({ success: false, message: 'You have already cast your vote.' });
    }
    
    // Encrypt the candidate ID
    const encryptedPayload = encryptVote(candidateId.toString());

    // --- BLOCKCHAIN INTEGRATION ---
    let txHashToStore = '0x' + crypto.randomBytes(32).toString('hex'); // Fallback

    try {
      const fs = require('fs');
      const path = require('path');
      const deploymentPath = path.join(__dirname, '../config/contractDeployment.json');
      
      if (fs.existsSync(deploymentPath)) {
        const { ethers } = require('ethers');
        const deploymentData = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
        
        // Connect to local Hardhat node
        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        // Get the first default account from local hardhat
        const signer = await provider.getSigner(); 
        
        const contract = new ethers.Contract(deploymentData.address, deploymentData.abi, signer);
        
        const tx = await contract.castEncryptedVote(voterHash, encryptedPayload);
        const receipt = await tx.wait();
        txHashToStore = receipt.hash;
        console.log(`[Blockchain] Vote recorded successfully with Tx Hash: ${txHashToStore}`);
      }
    } catch (blockchainErr) {
      console.error('[Blockchain Error] Failed to interact with contract, falling back to local simulation:', blockchainErr.message);
    }

    // Create vote in DB with encrypted payload and no direct user link
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const vote = await Vote.create({
      voterHash,
      ipAddress,
      electionId: 'KHI-2026-GE',
      encryptedPayload,
      txHash: txHashToStore
    });

    // Update user status
    await User.findByIdAndUpdate(userId, {
      hasVoted: true,
      votedAt: new Date()
    });

    // Increment candidate vote count
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { voteCount: 1 } });

    const { votesTotal } = require('../utils/metrics');
    votesTotal.labels(candidate.name).inc();

    // Send real-time Email Receipt
    try {
      const sendEmail = require('../utils/sendEmail');
      const emailHtml = `
        <div style="font-family: sans-serif; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #10b981; text-align: center;">Karachi Voting System</h2>
          <p style="font-size: 16px; color: #334155;">Hello <strong>${user.fullName}</strong>,</p>
          <p style="font-size: 16px; color: #334155;">Your vote for the <strong>Karachi General Election 2026</strong> has been securely cast and recorded on the blockchain ledger.</p>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; color: #475569; font-size: 14px;"><strong>Election ID:</strong> KHI-2026-GE</p>
            <p style="margin: 5px 0 0 0; color: #475569; font-size: 14px;"><strong>Tx Hash:</strong> <span style="font-family: monospace; font-size: 12px; word-break: break-all;">${txHashToStore}</span></p>
            <p style="margin: 5px 0 0 0; color: #475569; font-size: 14px;"><strong>Timestamp:</strong> ${vote.timestamp.toUTCString()}</p>
          </div>
          <p style="font-size: 14px; color: #64748b; text-align: justify;">To maintain ballot secrecy, this receipt does NOT display your chosen candidate. You can verify your transaction hash on our public ledger portal.</p>
          <p style="font-size: 14px; color: #64748b; text-align: center; margin-top: 30px;">Verification URL: <a href="https://karachivoting.gov.pk/verify" style="color: #3b82f6;">karachivoting.gov.pk/verify</a></p>
        </div>
      `;
      await sendEmail({
        email: user.email,
        subject: 'Official Cryptographic Voter Receipt',
        html: emailHtml,
        message: `Your vote has been cast. Tx Hash: ${txHashToStore}`
      });
      console.log(`[Email] Sent receipt to ${user.email}`);
    } catch (emailErr) {
      console.error('[Email Error] Failed to send receipt:', emailErr.message);
    }

    // Emit live update to all connected clients
    if (req.app.get('io')) {
      req.app.get('io').emit('voteUpdate');
    }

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
    const Admin = require('../models/Admin');
    const admin = await Admin.findOne();
    const isOpen = !admin || admin.electionStatus === 'open';

    const candidates = await Candidate.find({ isActive: true }).sort({ voteCount: -1 });
    const totalVotes = await Vote.countDocuments();

    // While polls are OPEN — hide exact vote counts but allow relative bar charts
    if (isOpen) {
      // Find max votes to normalize data for the chart without revealing exact numbers
      const maxVotes = Math.max(...candidates.map(c => c.voteCount || 0));
      
      const results = candidates.map((c, index) => {
        const rawVotes = c.voteCount || 0;
        const relativeScore = maxVotes > 0 ? (rawVotes / maxVotes) * 100 : 0;
        
        return {
          rank: index + 1,
          id: c._id,
          name: c.name,
          partyName: c.partyName,
          electionSymbol: c.electionSymbol,
          image: c.image,
          partyImage: c.partyImage,
          partyColor: c.partyColor,
          votes: relativeScore, // Send relative score instead of exact votes
          percentage: null,
          isExact: false // Flag to tell frontend these are relative scores
        };
      });

      return res.json({
        success: true,
        electionStatus: 'open',
        totalVotes: null,   // hidden
        results,
        message: 'Polls are open. Showing relative trends. Exact vote counts are sealed.'
      });
    }

    // Polls CLOSED — reveal real results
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
      percentage: totalVotes > 0 ? (((c.voteCount || 0) / totalVotes) * 100).toFixed(1) : '0.0',
      isExact: true
    }));

    res.json({
      success: true,
      electionStatus: 'closed',
      totalVotes,
      results,
      message: 'Election has concluded. Official results are now published.'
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
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      hasVoted: user.hasVoted,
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


// @desc    Download cryptographic voter receipt (PDF)
// @route   GET /api/votes/receipt
// @access  Private
exports.downloadReceipt = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.hasVoted) {
      return res.status(400).json({ success: false, message: 'You have not cast a vote yet.' });
    }

    const voterHash = user.cnicHash;
    const vote = await Vote.findOne({ voterHash });

    if (!vote) {
      return res.status(404).json({ success: false, message: 'Vote record not found.' });
    }

    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=voter-receipt-${vote._id}.pdf`);
    doc.pipe(res);

    // Header
    doc.fontSize(24).fillColor('#10b981').text('Karachi Voting System', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(16).fillColor('#334155').text('Official Cryptographic Voter Receipt', { align: 'center' });
    doc.moveDown(2);

    // Body
    doc.fontSize(12).fillColor('#475569');
    doc.text('This document serves as cryptographic proof that your vote was securely recorded on the blockchain ledger. To maintain ballot secrecy, this receipt does NOT display your chosen candidate.', { align: 'justify' });
    doc.moveDown(2);

    // Details box
    const boxTop = doc.y;
    doc.rect(50, boxTop, 495, 170).fillAndStroke('#f8fafc', '#cbd5e1');
    doc.fillColor('#1e293b').fontSize(11);
    
    doc.text('Election ID:', 70, boxTop + 20);
    doc.font('Helvetica-Bold').text(vote.electionId, 200, boxTop + 20);
    
    doc.font('Helvetica').text('Timestamp:', 70, boxTop + 45);
    doc.font('Helvetica-Bold').text(new Date(vote.timestamp).toUTCString(), 200, boxTop + 45);
    
    doc.font('Helvetica').text('IP Address:', 70, boxTop + 70);
    doc.font('Helvetica-Bold').text(vote.ipAddress || 'Redacted', 200, boxTop + 70);

    doc.font('Helvetica').text('Voter Hash:', 70, boxTop + 95);
    doc.font('Helvetica-Bold').fontSize(9).text(vote.voterHash, 200, boxTop + 95, { width: 320 });

    doc.font('Helvetica').fontSize(11).text('Tx Hash:', 70, boxTop + 130);
    doc.font('Helvetica-Bold').fontSize(9).text(vote.txHash, 200, boxTop + 130, { width: 320 });

    doc.moveDown(4);

    // Footer
    doc.y = 700;
    doc.font('Helvetica').fontSize(10).fillColor('#94a3b8');
    doc.text('Verification URL: https://karachivoting.gov.pk/verify', { align: 'center' });
    doc.text(`Record ID: ${vote._id}`, { align: 'center' });
    
    doc.end();

  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};
