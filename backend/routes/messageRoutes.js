const router = require('express').Router();
const auth = require('../middleware/auth');
const { sendMessage, getConversations, getConversation, markRead } = require('../controllers/messageController');

router.post('/', auth, sendMessage);
router.get('/conversations', auth, getConversations);
router.get('/conversations/:id', auth, getConversation);
router.put('/conversations/:id/read', auth, markRead);

module.exports = router;
