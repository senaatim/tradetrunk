const Notification = require('../models/Notification');

exports.getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.findByUser(req.user.id);
        const unreadCount = await Notification.getUnreadCount(req.user.id);
        res.json({ success: true, notifications, unreadCount });
    } catch (err) {
        next(err);
    }
};

exports.markRead = async (req, res, next) => {
    try {
        await Notification.markRead(req.params.id, req.user.id);
        res.json({ success: true, message: 'Notification marked as read' });
    } catch (err) {
        next(err);
    }
};

exports.markAllRead = async (req, res, next) => {
    try {
        await Notification.markAllRead(req.user.id);
        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (err) {
        next(err);
    }
};
