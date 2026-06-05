const express = require('express');
const patientController = require('../controllers/patient.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(protect);
router.use(restrictTo('patient'));

router.get('/me/profile', patientController.getMyProfile);
router.post('/profile', patientController.createProfile);
router.put('/profile', patientController.updateProfile);

module.exports = router;
