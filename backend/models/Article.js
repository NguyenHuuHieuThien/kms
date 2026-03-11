const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, default: '' }, // Keep as fallback or summary
    blocks: [
        {
            id: { type: String, required: true },
            type: {
                type: String,
                enum: ['h1', 'h2', 'h3', 'text', 'code', 'list'],
                default: 'text'
            },
            content: { type: String, default: '' },
            language: { type: String, default: 'typescript' }
        }
    ],
    subcategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subcategory', required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    tags: [{ type: String }],
    order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Article', ArticleSchema);
