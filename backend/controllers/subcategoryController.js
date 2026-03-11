const Subcategory = require('../models/Subcategory');

exports.getSubcategories = async (req, res) => {
    try {
        const subcategories = await Subcategory.find({ categoryId: req.params.catId }).sort({ order: 1 });
        res.json({ status: 'success', message: 'Subcategories fetched successfully', data: subcategories });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.createSubcategory = async (req, res) => {
    try {
        const subcategory = new Subcategory(req.body);
        await subcategory.save();
        res.status(201).json({ status: 'success', message: 'Subcategory created successfully', data: subcategory });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.updateSubcategory = async (req, res) => {
    try {
        const subcategory = await Subcategory.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!subcategory) return res.status(404).json({ status: 'error', message: 'Subcategory not found' });
        res.json({ status: 'success', message: 'Subcategory updated successfully', data: subcategory });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.deleteSubcategory = async (req, res) => {
    try {
        await Subcategory.deleteAndCascade(req.params.id);
        res.json({ status: 'success', message: 'Subcategory and its articles deleted successfully', data: null });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.getSubcategory = async (req, res) => {
    try {
        const subcategory = await Subcategory.findById(req.params.id);
        if (!subcategory) return res.status(404).json({ status: 'error', message: 'Subcategory not found' });
        res.json({ status: 'success', data: subcategory });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};
