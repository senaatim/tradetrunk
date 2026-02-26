const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const paystackService = require('../services/paystackService');

exports.initializePayment = async (req, res, next) => {
    try {
        const { order_id } = req.body;

        const order = await Order.findById(order_id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        if (order.buyer_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        if (order.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Order has already been processed' });
        }

        const user = await User.findById(req.user.id);
        const reference = `TT-${order.id}-${Date.now()}`;
        const callbackUrl = `${req.protocol}://${req.get('host')}/api/payments/verify/${reference}`;

        // Update order with reference
        await Order.updateStatus(order.id, 'pending');

        const result = await paystackService.initializeTransaction(
            user.email,
            order.amount,
            reference,
            callbackUrl
        );

        // Save reference to order
        const db = require('../config/db');
        await db.execute('UPDATE orders SET paystack_reference = ? WHERE id = ?', [reference, order.id]);

        res.json({
            success: true,
            authorization_url: result.data.authorization_url,
            reference: result.data.reference
        });
    } catch (err) {
        next(err);
    }
};

exports.verifyPayment = async (req, res, next) => {
    try {
        const { reference } = req.params;

        const result = await paystackService.verifyTransaction(reference);

        if (result.data.status === 'success') {
            const order = await Order.findByReference(reference);
            if (order && order.status === 'pending') {
                await Order.updateStatus(order.id, 'paid');
                await Product.markSold(order.product_id);
            }
            res.json({ success: true, message: 'Payment verified', order_id: order?.id });
        } else {
            res.status(400).json({ success: false, message: 'Payment not successful' });
        }
    } catch (err) {
        next(err);
    }
};

exports.webhook = async (req, res, next) => {
    try {
        // Verify webhook signature
        const hash = crypto
            .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
            .update(JSON.stringify(req.body))
            .digest('hex');

        if (hash !== req.headers['x-paystack-signature']) {
            return res.status(400).json({ message: 'Invalid signature' });
        }

        const { event, data } = req.body;

        if (event === 'charge.success') {
            const order = await Order.findByReference(data.reference);
            if (order && order.status === 'pending') {
                await Order.updateStatus(order.id, 'paid');
                await Product.markSold(order.product_id);
            }
        }

        res.status(200).json({ received: true });
    } catch (err) {
        next(err);
    }
};
