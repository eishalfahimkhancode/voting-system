const express = require('express');
const router = express.Router();
const {
  getCandidates, getCandidate, createCandidate, updateCandidate, deleteCandidate
} = require('../controllers/candidateController');
const { adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getCandidates);
router.get('/:id', getCandidate);
router.post('/', adminOnly, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'partyImage', maxCount: 1 }]), createCandidate);
router.put('/:id', adminOnly, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'partyImage', maxCount: 1 }]), updateCandidate);
router.delete('/:id', adminOnly, deleteCandidate);

module.exports = router;
