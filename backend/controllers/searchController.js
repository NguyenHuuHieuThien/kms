const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const Article = require('../models/Article');

exports.globalSearch = async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) {
            return res.json({ status: 'success', data: [] });
        }

        const regex = new RegExp(query, 'i');

        const [categories, subcategories, articles] = await Promise.all([
            Category.find({ name: regex }).limit(10),
            Subcategory.find({ name: regex }).populate('categoryId').limit(10),
            Article.find({ title: regex }).populate('subcategoryId').limit(20)
        ]);

        const results = [
            ...categories.map(c => ({
                _id: c._id,
                name: c.name,
                type: 'category',
                icon: c.icon || '📁'
            })),
            ...subcategories.map(s => ({
                _id: s._id,
                name: s.name,
                type: 'subcategory',
                icon: s.icon || '📂',
                parentName: s.categoryId?.name
            })),
            ...articles.map(a => ({
                _id: a._id,
                name: a.title,
                type: 'article',
                icon: '📄',
                parentName: a.subcategoryId?.name
            }))
        ];

        res.json({ status: 'success', data: results });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};
