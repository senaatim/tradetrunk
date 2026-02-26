const router = require('express').Router();
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const admin = require('../controllers/adminController');

router.use(auth, requireAdmin);

// Dashboard
router.get('/dashboard', admin.getDashboard);

// Users
router.get('/users', admin.getUsers);
router.put('/users/:id/role', admin.updateUserRole);
router.delete('/users/:id', admin.deleteUser);

// Products
router.get('/products', admin.getProducts);
router.put('/products/:id/status', admin.updateProductStatus);
router.delete('/products/:id', admin.deleteProduct);

// Orders
router.get('/orders', admin.getOrders);
router.get('/orders/:id', admin.getOrderDetail);
router.put('/orders/:id/status', admin.updateOrderStatus);

// Categories
router.get('/categories', admin.getCategories);
router.post('/categories', admin.createCategory);
router.put('/categories/:id', admin.updateCategory);
router.delete('/categories/:id', admin.deleteCategory);

// Reports
router.get('/reports', admin.getReports);

module.exports = router;
