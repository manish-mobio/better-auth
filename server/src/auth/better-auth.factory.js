const { betterAuth } = require('better-auth');
const { mongodbAdapter } = require('better-auth/adapters/mongodb');
const { MongoClient } = require('mongodb');


function parseTrustedOrigins(v) {
  return (v || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildSocialProviders() {
  const social = {};
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    social.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      prompt: 'select_account consent',
    };
  }
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    const baseURL = (process.env.BETTER_AUTH_URL || 'http://localhost:3000').replace(/\/$/, '');
    social.github = {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      scope: ['user:email'],
      prompt: 'consent',
      redirectURI: `${baseURL}/api/auth/callback/github`,
    };
  }
  return social;
}

async function createAuthStack() {
  const secret = process.env.AUTH_SECRET ?? process.env.BETTER_AUTH_SECRET;
  const trustedOrigins = parseTrustedOrigins(process.env.BETTER_AUTH_TRUSTED_ORIGINS);
  const baseURL = process.env.BETTER_AUTH_URL || 'http://localhost:3000';

  const mongoClient = new MongoClient(process.env.MONGO_URI);
  await mongoClient.connect();
  const dbName = process.env.MONGO_DB_NAME;
  const db = mongoClient.db(dbName);
  const auth = betterAuth({
    secret,
    baseURL,
    trustedOrigins,
    emailAndPassword: { enabled: true },
    socialProviders: buildSocialProviders(),
    database: mongodbAdapter(db, { client: mongoClient }),
  });

  return { auth, mongoClient };
}

module.exports = { createAuthStack };
