const express = require('express');
const router = express.Router();
const { getDashboard, getAllUsers, toggleBlockUser, deleteUser, toggleElectionStatus, getAdminResults, getDemographics } = require('../controllers/adminController');
const { adminOnly } = require('../middleware/auth');

router.get('/dashboard', adminOnly, getDashboard);
router.get('/users', adminOnly, getAllUsers);
router.put('/users/:id/block', adminOnly, toggleBlockUser);
router.delete('/users/:id', adminOnly, deleteUser);
router.put('/election/toggle', adminOnly, toggleElectionStatus);
router.get('/election/results', adminOnly, getAdminResults);
router.get('/demographics', adminOnly, getDemographics);

module.exports = router;
