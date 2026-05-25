const { connectDB } = require('./database');

// Initialize database connection
const initializeApp = async () => {
  try {
    await connectDB();
    console.log('🚀 Application initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize application:', error);
    process.exit(1);
  }
};

module.exports = { initializeApp };
