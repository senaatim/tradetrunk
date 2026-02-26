const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Product = require('../models/Product');
const Notification = require('../models/Notification');

exports.sendMessage = async (req, res, next) => {
    try {
        const { product_id, recipient_id, content } = req.body;

        if (!content || !product_id || !recipient_id) {
            return res.status(400).json({ success: false, message: 'product_id, recipient_id and content are required' });
        }

        const product = await Product.findById(product_id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Determine buyer/seller roles
        const buyer_id = product.seller_id === req.user.id ? recipient_id : req.user.id;
        const seller_id = product.seller_id;

        const conversation = await Conversation.findOrCreate({ product_id, buyer_id, seller_id });

        const messageId = await Message.create({
            conversation_id: conversation.id,
            sender_id: req.user.id,
            content
        });

        await Conversation.updateLastMessage(conversation.id);

        // Notify recipient
        await Notification.create({
            user_id: recipient_id,
            type: 'message',
            title: 'New message',
            content: content.substring(0, 100),
            reference_id: conversation.id,
            reference_type: 'conversation'
        });

        res.status(201).json({ success: true, message_id: messageId, conversation_id: conversation.id });
    } catch (err) {
        next(err);
    }
};

exports.getConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.findByUser(req.user.id);
        res.json({ success: true, conversations });
    } catch (err) {
        next(err);
    }
};

exports.getConversation = async (req, res, next) => {
    try {
        const conversation = await Conversation.findById(req.params.id);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }
        if (conversation.buyer_id !== req.user.id && conversation.seller_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const messages = await Message.findByConversation(req.params.id);
        res.json({ success: true, conversation, messages });
    } catch (err) {
        next(err);
    }
};

exports.markRead = async (req, res, next) => {
    try {
        await Message.markRead(req.params.id, req.user.id);
        res.json({ success: true, message: 'Messages marked as read' });
    } catch (err) {
        next(err);
    }
};
