const User = require('../models/User');

exports.getProfile = async (req, res, next) => {
    try {
        const user = await User.getSellerProfile(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, user });
    } catch (err) {
        next(err);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const { first_name, last_name, phone, bio, location } = req.body;
        await User.updateProfile(req.user.id, { first_name, last_name, phone, bio, location });
        const user = await User.findById(req.user.id);
        res.json({ success: true, user });
    } catch (err) {
        next(err);
    }
};

exports.uploadAvatar = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image provided' });
        }
        const avatar_url = `/uploads/${req.file.filename}`;
        await User.updateAvatar(req.user.id, avatar_url);
        res.json({ success: true, avatar_url });
    } catch (err) {
        next(err);
    }
};
