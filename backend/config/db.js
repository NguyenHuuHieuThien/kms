const mongoose = require('mongoose');

const connectDB = async () => {
    const MONGODB_URI = process.env.MONGODB_URI;
    try {
        console.log('⏳ Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');
    } catch (err) {
        console.error('❌ Could not connect to MongoDB. Please ensure MongoDB is running!');
        console.error('Error detail:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;

