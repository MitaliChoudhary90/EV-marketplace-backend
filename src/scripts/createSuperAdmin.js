import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SuperAdmin from '../models/superAdmin.model.js';

dotenv.config();

const createSuperAdmin = async () => {
  const [name, email, phone, password] = process.argv.slice(2);

  if (!name || !email || !phone || !password) {
    console.error('Usage: node createSuperAdmin.js <name> <email> <phone> <password>');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  try {
    const existing = await SuperAdmin.findOne({ email });
    if (existing) {
      console.error('SuperAdmin with this email already exists.');
      process.exit(1);
    }

    const superAdmin = new SuperAdmin({ name, email, phone, password });
    await superAdmin.save();

    console.log('✅ SuperAdmin created successfully');
  } catch (err) {
    console.error(' Error:', err);
  } finally {
    await mongoose.disconnect();
  }
};

createSuperAdmin();
