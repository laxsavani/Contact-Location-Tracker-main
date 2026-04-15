const User = require('./models/User');
const sequelize = require('./config/db');

async function seedAdmin() {
  try {
    // Ensure connection is established and tables exist
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Connection established and tables synced.');

    // 1. Demote any existing admins to 'user' role
    await User.update(
      { role: 'user' },
      { where: { role: 'admin' } }
    );
    console.log('Existing admins demoted to user.');

    // 2. Check if the target admin exists
    const email = 'laxsavani4259@gmail.com';
    const password = 'Laksh@123';
    
    let adminUser = await User.findOne({ where: { email } });

    if (adminUser) {
      // If exists, update password and role
      adminUser.password = password; // pre-save hook will hash it
      adminUser.role = 'admin';
      adminUser.accessStatus = 'approved';
      await adminUser.save();
      console.log('Admin user updated successfully.');
    } else {
      // Create new admin
      await User.create({
        name: 'Admin',
        email,
        password,
        role: 'admin',
        accessStatus: 'approved'
      });
      console.log('Admin user created successfully.');
    }

    console.log('Database seeded securely with 1 admin.');
  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    process.exit();
  }
}

seedAdmin();
