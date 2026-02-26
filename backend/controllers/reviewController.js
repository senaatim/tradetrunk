const Review = require('../models/Review');
const Order = require('../models/Order');
const Notification = require('../models/Notification');

exports.createReview = async (req, res, next) => {
    try {
        const { order_id, rating, comment } = req.body;

        if (!order_id || !rating || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Valid order_id and rating (1-5) are required' });
        }

        const order = await Order.findById(order_id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        if (order.status !== 'delivered') {
            return res.status(400).json({ success: false, message: 'Can only review delivered orders' });
        }
        if (order.buyer_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Only the buyer can leave a review' });
        }

        const alreadyReviewed = await Review.hasReviewed(order_id);
        if (alreadyReviewed) {
            return res.status(400).json({ success: false, message: 'You already reviewed this order' });
        }

        const reviewId = await Review.create({
            order_id,
            reviewer_id: req.user.id,
            reviewee_id: order.seller_id,
            product_id: order.product_id,
            rating,
            comment
        });

        // Notify seller
        await Notification.create({
            user_id: order.seller_id,
            type: 'review',
            title: 'New review received',
            content: `You received a ${rating}-star review`,
            reference_id: reviewId,
            reference_type: 'review'
        });

        res.status(201).json({ success: true, message: 'Review submitted' });
    } catch (err) {
        next(err);
    }
};

exports.getUserReviews = async (req, res, next) => {
    try {
        const reviews = await Review.findByUser(req.params.userId);
        const stats = await Review.getAvgRating(req.params.userId);
        res.json({ success: true, reviews, ...stats });
    } catch (err) {
        next(err);
    }
};

exports.getProductReviews = async (req, res, next) => {
    try {
        const reviews = await Review.findByProduct(req.params.productId);
        res.json({ success: true, reviews });
    } catch (err) {
        next(err);
    }
};
