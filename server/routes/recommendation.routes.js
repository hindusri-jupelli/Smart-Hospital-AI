const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendation.controller');

// open endpoint; could be called by patients when looking for specialist
router.get('/', recommendationController.getRecommendation);
router.post('/', recommendationController.getRecommendation);

module.exports = router;
