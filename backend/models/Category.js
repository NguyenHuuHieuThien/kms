const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  icon: { type: String, default: '📁' },
  order: { type: Number, default: 0 }
}, { timestamps: true });

CategorySchema.statics.deleteAndCascade = async function (id) {
  const session = await this.startSession();
  try {
    session.startTransaction();
    await this.findByIdAndDelete(id).session(session);
    const subcategories = await mongoose.model('Subcategory').find({ categoryId: id }).session(session);
    const subcategoryIds = subcategories.map(s => s._id);
    await mongoose.model('Subcategory').deleteMany({ categoryId: id }).session(session);
    await mongoose.model('Article').deleteMany({ subcategoryId: { $in: subcategoryIds } }).session(session);
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

module.exports = mongoose.model('Category', CategorySchema);
