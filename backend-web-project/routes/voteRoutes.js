const express = require('express');
const router = express.Router();
const { castVote, getResults, getVoteStatus, getAllVotes, getLedger, downloadReceipt } = require('../controllers/voteController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/cast', protect, castVote);
router.get('/results', getResults);
router.get('/ledger', getLedger);
router.get('/status', protect, getVoteStatus);
router.get('/receipt', protect, downloadReceipt);
router.get('/all', adminOnly, getAllVotes);

module.exports = router;
