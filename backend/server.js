require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const initCronJobs = require('./src/cron');

// Connect to Database
connectDB();

// Initialize Scheduled Jobs
initCronJobs();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
