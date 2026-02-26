const Order = require('../models/Order');
const Product = require('../models/Product');
const Notification = require('../models/Notification');

exports.createOrder = async (req, res, next) => {
    try {
        const { product_id, shipping_address } = req.body;

        const product = await Product.findById(product_id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        if (product.status !== 'active') {
            return res.status(400).json({ success: false, message: 'Product is no longer available' });
        }
        if (product.seller_id === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot buy your own product' });
        }

        const commissionRate = parseFloat(process.env.COMMISSION_RATE) || 0.10;
        const platform_fee = parseFloat((product.price * commissionRate).toFixed(2));

        const orderId = await Order.create({
            buyer_id: req.user.id,
            seller_id: product.seller_id,
            product_id,
            amount: product.price,
            platform_fee,
            shipping_address
        });

        // Notify seller
        await Notification.create({
            user_id: product.seller_id,
            type: 'order',
            title: 'New order received',
            content: `Someone wants to buy "${product.title}"`,
            reference_id: orderId,
            reference_type: 'order'
        });

        const order = await Order.findById(orderId);
        res.status(201).json({ success: true, order });
    } catch (err) {
        next(err);
    }
};

exports.getOrders = async (req, res, next) => {
    try {
        const role = req.query.role || 'buyer';
        const orders = await Order.findByUser(req.user.id, role);
        res.json({ success: true, orders });
    } catch (err) {
        next(err);
    }
};

exports.getOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        if (order.buyer_id !== req.user.id && order.seller_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        res.json({ success: true, order });
    } catch (err) {
        next(err);
    }
};

exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Sellers can mark as shipped, buyers can mark as delivered
        if (status === 'shipped' && order.seller_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Only the seller can mark as shipped' });
        }
        if (status === 'delivered' && order.buyer_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Only the buyer can confirm delivery' });
        }

        await Order.updateStatus(req.params.id, status);

        // Notify the other party
        const notifyUserId = status === 'shipped' ? order.buyer_id : order.seller_id;
        await Notification.create({
            user_id: notifyUserId,
            type: 'order',
            title: `Order ${status}`,
            content: `Order #${order.id} has been marked as ${status}`,
            reference_id: order.id,
            reference_type: 'order'
        });

        res.json({ success: true, message: `Order marked as ${status}` });
    } catch (err) {
        next(err);
    }
};
