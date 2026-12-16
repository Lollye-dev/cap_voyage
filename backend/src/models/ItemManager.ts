import type { ResultSetHeader } from "mysql2/promise";
import AbstractManager from "./AbstractManager.js";

interface Item {
  id?: number;
  title: string;
}

export default class ItemManager extends AbstractManager {
  constructor() {
    super({ table: "item" });
  }

  insert(item: Item) {
    return this.database.query<ResultSetHeader>(
        `INSERT INTO ${this.table} (title) VALUES (?)`,
      [item.title]
    );
  }

  update(item: Item) {
    return this.database.query<ResultSetHeader>(
      `UPDATE ${this.table} SET title = ? WHERE id = ?`,
      [item.title, item.id]
    );
  }
}