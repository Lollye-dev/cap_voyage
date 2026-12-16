import type { Pool } from "mysql2/promise";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";

interface ManagerConfig {
  table: string;
}

export default class AbstractManager {
  protected table: string;
  protected database!: Pool;

  constructor({ table }: ManagerConfig) {
    this.table = table;
  }

  find(id: number) {
  return this.database.query<RowDataPacket[]>(
    `SELECT * FROM ${this.table} WHERE id = ?`,
    [id]
  );
  }

  findAll() {
    return this.database.query<RowDataPacket[]>(
      `SELECT * FROM ${this.table}`
    );
  }

  delete(id: number) {
    return this.database.query<ResultSetHeader>(
      `DELETE FROM ${this.table} WHERE id = ?`,
      [id]
    );
  }

  setDatabase(database: Pool) {
    this.database = database;
  }
}