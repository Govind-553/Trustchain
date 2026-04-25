const { betterAuth } = require("better-auth");
const { mongodbAdapter } = require("better-auth/adapters/mongodb");
const mongoose = require("mongoose");

const auth = betterAuth({
  database: mongodbAdapter(mongoose.connection.db),
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    // Optional: add more providers here
  },
  secret: process.env.BETTERAUTH_SECRET,
});

module.exports = { auth };
