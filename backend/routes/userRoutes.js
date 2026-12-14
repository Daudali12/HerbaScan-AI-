const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/allergies', protect, userController.getAllergies);
router.put('/allergies', protect, userController.updateAllergies);

module.exports = router;