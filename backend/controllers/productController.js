const Product = require('../models/Product');

exports.getProducts = async (req, res, next) => {
    try {
        const result = await Product.findAll(req.query);
        res.json({ success: true, ...result });
    } catch (err) {
        next(err);
    }
};

exports.getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, product });
    } catch (err) {
        next(err);
    }
};

exports.createProduct = async (req, res, next) => {
    try {
        const { category_id, title, description, price, condition_type, location } = req.body;

        if (!title || !description || !price) {
            return res.status(400).json({ success: false, message: 'Title, description and price are required' });
        }

        const productId = await Product.create({
            seller_id: req.user.id,
            category_id, title, description, price, condition_type, location
        });

        // Handle image uploads
        if (req.files && req.files.length > 0) {
            for (let i = 0; i < req.files.length; i++) {
                await Product.addImage(productId, `/uploads/${req.files[i].filename}`, i === 0, i);
            }
        }

        const product = await Product.findById(productId);
        res.status(201).json({ success: true, product });
    } catch (err) {
        next(err);
    }
};

exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        if (product.seller_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        await Product.update(req.params.id, req.body);

        // Handle new image uploads
        if (req.files && req.files.length > 0) {
            await Product.deleteImages(req.params.id);
            for (let i = 0; i < req.files.length; i++) {
                await Product.addImage(req.params.id, `/uploads/${req.files[i].filename}`, i === 0, i);
            }
        }

        const updated = await Product.findById(req.params.id);
        res.json({ success: true, product: updated });
    } catch (err) {
        next(err);
    }
};

exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        if (product.seller_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        await Product.softDelete(req.params.id);
        res.json({ success: true, message: 'Product deleted' });
    } catch (err) {
        next(err);
    }
};

exports.getUserProducts = async (req, res, next) => {
    try {
        const products = await Product.findByUser(req.params.userId);
        res.json({ success: true, products });
    } catch (err) {
        next(err);
    }
};
