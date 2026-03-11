const Article = require('../models/Article');

exports.getArticles = async (req, res) => {
    try {
        const articles = await Article.find({ subcategoryId: req.params.subId }).sort({ order: 1 });
        res.json({ status: 'success', message: 'Articles fetched successfully', data: articles });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.getArticleDetail = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) return res.status(404).json({ status: 'error', message: 'Article not found' });
        res.json({ status: 'success', message: 'Article detail fetched successfully', data: article });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.createArticle = async (req, res) => {
    try {
        const article = new Article(req.body);
        await article.save();
        res.status(201).json({ status: 'success', message: 'Article created successfully', data: article });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.updateArticle = async (req, res) => {
    try {
        const article = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!article) return res.status(404).json({ status: 'error', message: 'Article not found' });
        res.json({ status: 'success', message: 'Article updated successfully', data: article });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.deleteArticle = async (req, res) => {
    try {
        const article = await Article.findByIdAndDelete(req.params.id);
        if (!article) return res.status(404).json({ status: 'error', message: 'Article not found' });
        res.json({ status: 'success', message: 'Article deleted successfully', data: null });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};
