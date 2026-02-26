const Wishlist = require('../models/Wishlist');

exports.getWishlist = async (req, res, next) => {
    try {
        const items = await Wishlist.findByUser(req.user.id);
        res.json({ success: true, items });
    } catch (err) {
        next(err);
    }
};

exports.addToWishlist = async (req, res, next) => {
    try {
        await Wishlist.add(req.user.id, req.params.productId);
        res.status(201).json({ success: true, message: 'Added to wishlist' });
    } catch (err) {
        next(err);
    }
};

exports.removeFromWishlist = async (req, res, next) => {
    try {
        await Wishlist.remove(req.user.id, req.params.productId);
        res.json({ success: true, message: 'Removed from wishlist' });
    } catch (err) {
        next(err);
    }
};
