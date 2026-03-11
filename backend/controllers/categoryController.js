const Category = require('../models/Category');

exports.getCategories = async (req, res) => {
    try {
        const { limit = 20, offset = 0, q = '' } = req.query;
        const query = q ? { name: new RegExp(q, 'i') } : {};

        const [categories, total] = await Promise.all([
            Category.find(query)
                .sort({ order: 1, name: 1 })
                .skip(parseInt(offset))
                .limit(parseInt(limit)),
            Category.countDocuments(query)
        ]);

        res.json({
            status: 'success',
            message: 'Categories fetched successfully',
            data: {
                categories,
                total,
                hasMore: (parseInt(offset) + categories.length) < total
            }
        });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const category = new Category(req.body);
        await category.save();
        res.status(201).json({ status: 'success', message: 'Category created successfully', data: category });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!category) return res.status(404).json({ status: 'error', message: 'Category not found' });
        res.json({ status: 'success', message: 'Category updated successfully', data: category });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        await Category.deleteAndCascade(req.params.id);
        res.json({ status: 'success', message: 'Category and its contents deleted successfully', data: null });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.getCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ status: 'error', message: 'Category not found' });
        res.json({ status: 'success', data: category });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};
