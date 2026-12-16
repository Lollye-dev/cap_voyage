import "dotenv/config";
import { faker } from "@faker-js/faker";
import { fileURLToPath } from "node:url";
import database from "./database/client.js";

const seed = async (): Promise<void> => {
  try {
    const queries = [];

    // Remove existing data
    await database.query("TRUNCATE item");

    // Generate fake data
    for (let i = 0; i < 10; i += 1) {
      queries.push(
        database.query("INSERT INTO item(title) VALUES (?)", [
          faker.lorem.word(),
        ])
      );
    }

    await Promise.all(queries);

    console.info(
      `${process.env.DB_NAME} filled from ${fileURLToPath(import.meta.url)} 🌱`
    );
  } catch (error: unknown) {
    console.error("Error filling the database:", error);
    process.exitCode = 1;
  } finally {
    await database.end();
  }
};

seed();