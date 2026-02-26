const router = require('express').Router();
const auth = require('../middleware/auth');
const { getWishlist, addToWishlist, removeFromWishlist } = require('../controllers/wishlistController');

router.get('/', auth, getWishlist);
router.post('/:productId', auth, addToWishlist);
router.delete('/:productId', auth, removeFromWishlist);

module.exports = router;
