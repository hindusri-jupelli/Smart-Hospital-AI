const recommendationService = require('../services/recommendation.service');

exports.getRecommendation = async (req, res, next) => {
  try {
    // accept symptoms either as body or query
    const symptoms = req.body.symptoms || req.query.symptoms || '';
    const specialization = recommendationService.recommend(symptoms);
    res.json({ success: true, data: { specialization } });
  } catch (error) {
    next(error);
  }
};
