const mongoose = require('mongoose');

const SubcategorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    icon: { type: String, default: '📄' },
    order: { type: Number, default: 0 }
}, { timestamps: true });

SubcategorySchema.statics.deleteAndCascade = async function (id) {
    const session = await this.startSession();
    try {
        session.startTransaction();
        await this.findByIdAndDelete(id).session(session);
        await mongoose.model('Article').deleteMany({ subcategoryId: id }).session(session);
        await session.commitTransaction();
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

module.exports = mongoose.model('Subcategory', SubcategorySchema);
