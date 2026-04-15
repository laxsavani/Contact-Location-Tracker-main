const { Sequelize } = require("sequelize");
const dotenv = require("dotenv");
dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

let sequelize;

const dbPassword = process.env.DB_PASSWORD === undefined ? "" : process.env.DB_PASSWORD;
const dbUser = process.env.DB_USER === undefined ? "" : String(process.env.DB_USER).trim();

if (!dbUser) {
  console.error(
    "Fatal: DB_USER environment variable is missing or empty. Set DB_USER in your environment (Render dashboard or .env).",
  );
  // Throw so startup logs show a clear failure instead of a vague access denied error
  throw new Error("Missing DB_USER environment variable");
}

sequelize = new Sequelize(
  process.env.DB_NAME,
  dbUser,
  dbPassword,
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: false,
    dialectOptions: isProduction
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
          connectTimeout: 60000,
        }
      : {},
    pool: {
      max: 5,
      min: 0,
      acquire: 60000,
      idle: 10000,
    },
  }
);

// Just exports the sequelize instance — sync is done in server.js
module.exports = sequelize;
