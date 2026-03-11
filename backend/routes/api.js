const express = require('express');
const router = express.Router();

const categoryRoutes = require('./categoryRoutes');
const subcategoryRoutes = require('./subcategoryRoutes');
const articleRoutes = require('./articleRoutes');
const searchController = require('../controllers/searchController');

router.use('/categories', categoryRoutes);
router.use('/subcategories', subcategoryRoutes);
router.use('/articles', articleRoutes);
router.get('/search', searchController.globalSearch);

module.exports = router;
