/**
 * db.js — Postgres database client singleton using the postgres.js driver
 * Replaces the Supabase JS client so we can connect directly using the connection string.
 */

const postgres = require('postgres');

const connectionString = process.env.SUPABASE_SERVICE_KEY;

if (!connectionString || !connectionString.startsWith('postgres')) {
  console.error('❌ Missing or invalid Postgres connection string in SUPABASE_SERVICE_KEY');
  process.exit(1);
}

// Connect to the database using the provided connection string
const sql = postgres(connectionString, {
  ssl: 'require', // Supabase requires SSL
});

module.exports = sql;
