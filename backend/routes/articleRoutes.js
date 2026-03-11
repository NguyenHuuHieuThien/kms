const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');

// Standard CRUD
router.get('/:id', articleController.getArticleDetail);
router.post('/', articleController.createArticle);
router.put('/:id', articleController.updateArticle);
router.delete('/:id', articleController.deleteArticle);

module.exports = router;
