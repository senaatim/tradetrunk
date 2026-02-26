const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { getProfile, updateProfile, uploadAvatar } = require('../controllers/userController');

router.put('/profile', auth, updateProfile);
router.put('/avatar', auth, upload.single('avatar'), uploadAvatar);
router.get('/:id', getProfile);

module.exports = router;
