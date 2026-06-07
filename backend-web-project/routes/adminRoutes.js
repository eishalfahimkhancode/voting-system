const express = require('express');
const router = express.Router();
const { getDashboard, getAllUsers, toggleBlockUser, deleteUser } = require('../controllers/adminController');
const { adminOnly } = require('../middleware/auth');

router.get('/dashboard', adminOnly, getDashboard);
router.get('/users', adminOnly, getAllUsers);
router.put('/users/:id/block', adminOnly, toggleBlockUser);
router.delete('/users/:id', adminOnly, deleteUser);

module.exports = router;
