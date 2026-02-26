const Category = require('../models/Category');

exports.getCategories = async (req, res, next) => {
    try {
        const categories = await Category.findAll();
        res.json({ success: true, categories });
    } catch (err) {
        next(err);
    }
};
