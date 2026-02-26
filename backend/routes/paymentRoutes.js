const router = require('express').Router();
const auth = require('../middleware/auth');
const { initializePayment, verifyPayment, webhook } = require('../controllers/paymentController');

router.post('/initialize', auth, initializePayment);
router.get('/verify/:reference', verifyPayment);
router.post('/webhook', webhook);

module.exports = router;
