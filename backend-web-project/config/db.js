const mongoose = require('mongoose');

const isPlaceholderUri = (uri) => {
  if (!uri) return true;
  return uri.includes('<username>') || uri.includes('cluster0.xxxxx') || uri.includes('mongodb+srv://<');
};

const getMongoUri = () => {
  const uri = process.env.MONGO_URI?.trim();
  if (isPlaceholderUri(uri)) {
    console.warn('⚠️ MONGO_URI is not configured or still using a placeholder. Falling back to local MongoDB at mongodb://127.0.0.1:27017/karachi_voting');
    console.warn('   Set a valid MONGO_URI in backend-web-project/.env to avoid this fallback.');
    return 'mongodb://127.0.0.1:27017/karachi_voting';
  }
  return uri;
};

const connectDB = async () => {
  const mongoUri = getMongoUri();
  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Seed admin if not exists
    const Admin = require('../models/Admin');
    const bcrypt = require('bcryptjs');
    const adminExists = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@12345', 10);
      await Admin.create({
        name: 'Super Admin',
        email: process.env.ADMIN_EMAIL || 'admin@karachivotes.pk',
        password: hashedPassword,
        role: 'superadmin'
      });
      console.log('✅ Default admin created');
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    if (mongoUri.startsWith('mongodb://127.0.0.1')) {
      console.error('   Local MongoDB appears unavailable. Start MongoDB or update backend-web-project/.env with a valid MONGO_URI.');
    } else {
      console.error('   Verify that the MongoDB URI is valid and reachable from this machine.');
    }
    process.exit(1);
  }
};

module.exports = connectDB;
