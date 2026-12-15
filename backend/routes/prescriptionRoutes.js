const express = require('express');
const prescriptionController = require('../controllers/prescriptionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/analyze', protect, prescriptionController.analyzeFace);
router.post('/generate', protect, prescriptionController.generatePrescription);
router.get('/history', protect, prescriptionController.getPrescriptionHistory);
router.patch(
  '/reminders/:id/toggle',
  protect,
  prescriptionController.toggleReminder
);
router.patch(
  '/reminders/:id/times',
  protect,
  prescriptionController.updateReminderTimes
);

module.exports = router;