const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getUserProducts } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/user/:userId', getUserProducts);
router.get('/:id', getProduct);
router.post('/', auth, upload.array('images', 5), createProduct);
router.put('/:id', auth, upload.array('images', 5), updateProduct);
router.delete('/:id', auth, deleteProduct);

module.exports = router;
