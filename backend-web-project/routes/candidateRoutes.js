const express = require('express');
const router = express.Router();
const {
  getCandidates, getCandidate, createCandidate, updateCandidate, deleteCandidate
} = require('../controllers/candidateController');
const { adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getCandidates);
router.get('/:id', getCandidate);
router.post('/', adminOnly, upload.single('image'), createCandidate);
router.put('/:id', adminOnly, upload.single('image'), updateCandidate);
router.delete('/:id', adminOnly, deleteCandidate);

module.exports = router;
