require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const mysql = require("mysql2/promise");

const migrate = async () => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    await connection.query(`drop database if exists ${DB_NAME}`);
    await connection.query(`create database ${DB_NAME}`);
    await connection.query(`use ${DB_NAME}`);

    const sql = fs.readFileSync(
      path.join(__dirname, "database", "database.sql"),
      "utf8",
    );

    await connection.query(sql);

    console.info(`Database ${DB_NAME} created from database/database.sql`);
  } finally {
    await connection.end();
  }
};

migrate().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
