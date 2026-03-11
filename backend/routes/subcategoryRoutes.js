const express = require('express');
const router = express.Router();
const subcategoryController = require('../controllers/subcategoryController');
const articleController = require('../controllers/articleController');

// Standard CRUD
router.post('/', subcategoryController.createSubcategory);
router.get('/:id', subcategoryController.getSubcategory);
router.put('/:id', subcategoryController.updateSubcategory);
router.delete('/:id', subcategoryController.deleteSubcategory);

// Nested resource: Articles of a Subcategory
router.get('/:subId/articles', articleController.getArticles);

module.exports = router;
