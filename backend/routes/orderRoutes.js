const router = require('express').Router();
const auth = require('../middleware/auth');
const { createOrder, getOrders, getOrder, updateOrderStatus } = require('../controllers/orderController');

router.post('/', auth, createOrder);
router.get('/', auth, getOrders);
router.get('/:id', auth, getOrder);
router.put('/:id/status', auth, updateOrderStatus);

module.exports = router;
