import "dotenv/config";
import fs from "node:fs";
import mysql from "mysql2/promise";

const migrate = async (): Promise<void> => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

  if (!DB_NAME) {
    throw new Error("DB_NAME is missing from environment variables.");
  }

  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    await connection.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);
    await connection.query(`CREATE DATABASE \`${DB_NAME}\``);
    await connection.query(`USE \`${DB_NAME}\``);

    const sql = fs.readFileSync("./database/schema.sql", "utf8");
    await connection.query(sql);
  } finally {
    await connection.end();
  }
};

migrate().catch((error: Error) => {
  console.error("Migration failed:", error);
  process.exitCode = 1;
});