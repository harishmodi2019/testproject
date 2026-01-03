// schedules/tokenCleanup.js
const cron = require('node-cron');
const RevokedToken = require('../models/revokedTokenModel');

// Function to clean up expired tokens
const cleanUpExpiredTokens = async () => {
  const now = new Date();
  await RevokedToken.deleteMany({ expiresAt: { $lte: now } });
  
};

// Schedule the cleanup job to run every day at midnight
cron.schedule('0 0 * * *', cleanUpExpiredTokens);
