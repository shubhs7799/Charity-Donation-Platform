const bcrypt = require('bcrypt');
const { User } = require('../models');

async function bootstrapAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.log('⚠️  Admin credentials not found in environment variables');
      return;
    }

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      return;
    }

    // Create admin user
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    
    await User.create({
      name: 'Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin'
    });

    console.log('✅ Admin user created successfully');
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  }
}

module.exports = { bootstrapAdmin };
