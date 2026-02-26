const router = require('express').Router();
const auth = require('../middleware/auth');
const { createReview, getUserReviews, getProductReviews } = require('../controllers/reviewController');

router.post('/', auth, createReview);
router.get('/user/:userId', getUserReviews);
router.get('/product/:productId', getProductReviews);

module.exports = router;
