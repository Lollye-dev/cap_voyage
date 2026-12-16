import "dotenv/config";
import mysql from "mysql2/promise";
import ItemManager from "./ItemManager.js";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

const pool = mysql.createPool({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
});

pool.getConnection().then((connection) => {
  connection.release();
}).catch(() => {
  console.warn(
    "Warning: Failed to get a DB connection.",
    "Did you create a .env file with valid credentials?",
    "Routes using models won't work as intended"
  );
});

const models = {
  item: new ItemManager(),
};

models.item.setDatabase(pool);

export default new Proxy(models, {
  get(target, prop: string) {
    if (prop in target) {
      return target[prop as keyof typeof target];
    }

    const pascalize = (value: string) =>
      value.slice(0, 1).toUpperCase() + value.slice(1);

    throw new ReferenceError(
      `models.${prop} is not defined. Did you create ${pascalize(
        String(prop)
      )}Manager.ts, and did you register it in backend/src/models/index.ts?`
    );
  },
});