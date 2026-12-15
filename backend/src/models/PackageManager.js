const AbstractManager = require("./AbstractManager");

const SORT_SQL = {
  price_asc: "p.price_per_person ASC",
  price_desc: "p.price_per_person DESC",
  duration_asc: "p.duration_days ASC",
  duration_desc: "p.duration_days DESC",
};

const SELECT_PACKAGE = `
  SELECT p.*,
         d.name_fr AS destination_name_fr,
         d.country_code AS destination_country_code,
         d.region AS destination_region,
         d.image_url AS destination_image_url,
         (SELECT GROUP_CONCAT(l.landscape_type ORDER BY l.id SEPARATOR ',')
            FROM package_landscape pl
            JOIN landscape l ON l.id = pl.landscape_id
           WHERE pl.package_id = p.id) AS landscapes
    FROM package p
    JOIN destination d ON d.id = p.destination_id`;

const toLandscapes = (row) => (row.landscapes ? row.landscapes.split(",") : []);

const toCard = (row) => ({
  id: row.id,
  title: row.title,
  price_per_person: row.price_per_person,
  duration_days: row.duration_days,
  package_image: row.package_image,
  is_published: Boolean(row.is_published),
  destination: {
    name_fr: row.destination_name_fr,
    country_code: row.destination_country_code,
    region: row.destination_region,
  },
  landscapes: toLandscapes(row),
});

const toDetail = (row, steps) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  price_per_person: row.price_per_person,
  duration_days: row.duration_days,
  flight_hours: row.flight_hours,
  season_start: row.season_start,
  season_end: row.season_end,
  climate: row.climate,
  atmosphere: row.atmosphere,
  food: row.food,
  family_friendly: Boolean(row.family_friendly),
  is_published: Boolean(row.is_published),
  package_image: row.package_image,
  included: row.included,
  not_included: row.not_included,
  destination: {
    id: row.destination_id,
    name_fr: row.destination_name_fr,
    country_code: row.destination_country_code,
    region: row.destination_region,
    image_url: row.destination_image_url,
  },
  landscapes: toLandscapes(row),
  steps,
});

class PackageManager extends AbstractManager {
  constructor() {
    super({ table: "package" });
  }

  async findAll({ filters = {}, includeUnpublished = false } = {}) {
    const conditions = [];
    const values = [];

    if (!includeUnpublished) {
      conditions.push("p.is_published = TRUE");
    } else if (filters.published !== undefined) {
      conditions.push("p.is_published = ?");
      values.push(filters.published);
    }
    if (filters.max_price !== undefined) {
      conditions.push("p.price_per_person <= ?");
      values.push(filters.max_price);
    }
    if (filters.min_duration !== undefined) {
      conditions.push("p.duration_days >= ?");
      values.push(filters.min_duration);
    }
    if (filters.max_duration !== undefined) {
      conditions.push("p.duration_days <= ?");
      values.push(filters.max_duration);
    }
    if (filters.month !== undefined) {
      conditions.push(`(
        (p.season_start <= p.season_end AND ? BETWEEN p.season_start AND p.season_end)
        OR (p.season_start > p.season_end AND (? >= p.season_start OR ? <= p.season_end)))`);
      values.push(filters.month, filters.month, filters.month);
    }
    if (filters.region) {
      conditions.push("d.region = ?");
      values.push(filters.region);
    }
    if (filters.landscape) {
      conditions.push(`EXISTS (
        SELECT 1 FROM package_landscape pl
          JOIN landscape l ON l.id = pl.landscape_id
         WHERE pl.package_id = p.id AND l.landscape_type = ?)`);
      values.push(filters.landscape);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy = SORT_SQL[filters.sort] ?? "p.created_at DESC, p.id DESC";

    const [rows] = await this.database.query(
      `${SELECT_PACKAGE} ${where} ORDER BY ${orderBy}`,
      values,
    );
    return rows.map(toCard);
  }

  async find(id, { includeUnpublished = false } = {}) {
    const publishedOnly = includeUnpublished ? "" : "AND p.is_published = TRUE";
    const [rows] = await this.database.query(
      `${SELECT_PACKAGE} WHERE p.id = ? ${publishedOnly}`,
      [id],
    );
    if (rows.length === 0) {
      return null;
    }

    const [steps] = await this.database.query(
      `SELECT day_number, step_title, step_description
         FROM step
        WHERE package_id = ?
        ORDER BY day_number`,
      [id],
    );

    return toDetail(rows[0], steps);
  }

  async insert(pack) {
    return this.#inTransaction(async (connection) => {
      const [result] = await connection.query(
        `INSERT INTO package
           (title, description, price_per_person, duration_days, flight_hours,
            season_start, season_end, climate, atmosphere, food, family_friendly,
            package_image, included, not_included, destination_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        this.#columnValues(pack),
      );
      const id = result.insertId;

      await this.#insertChildren(connection, id, pack);
      return id;
    });
  }

  async update(id, pack) {
    return this.#inTransaction(async (connection) => {
      const [result] = await connection.query(
        `UPDATE package
            SET title = ?, description = ?, price_per_person = ?, duration_days = ?,
                flight_hours = ?, season_start = ?, season_end = ?, climate = ?,
                atmosphere = ?, food = ?, family_friendly = ?, package_image = ?,
                included = ?, not_included = ?, destination_id = ?
          WHERE id = ?`,
        [...this.#columnValues(pack), id],
      );
      if (result.affectedRows === 0) {
        return false;
      }

      await connection.query(
        "DELETE FROM package_landscape WHERE package_id = ?",
        [id],
      );
      await connection.query("DELETE FROM step WHERE package_id = ?", [id]);
      await this.#insertChildren(connection, id, pack);
      return true;
    });
  }

  async setPublished(id, isPublished) {
    const [result] = await this.database.query(
      "UPDATE package SET is_published = ? WHERE id = ?",
      [isPublished, id],
    );
    return result.affectedRows > 0;
  }

  async deleteOrUnpublish(id) {
    try {
      const [result] = await super.delete(id);
      return result.affectedRows > 0 ? "deleted" : null;
    } catch (err) {
      if (err.code !== "ER_ROW_IS_REFERENCED_2") {
        throw err;
      }
      await this.setPublished(id, false);
      return "unpublished";
    }
  }

  #columnValues(pack) {
    return [
      pack.title,
      pack.description,
      pack.price_per_person,
      pack.duration_days,
      pack.flight_hours,
      pack.season_start,
      pack.season_end,
      pack.climate,
      pack.atmosphere,
      pack.food,
      pack.family_friendly,
      pack.package_image,
      pack.included ?? null,
      pack.not_included ?? null,
      pack.destination_id,
    ];
  }

  async #insertChildren(connection, packageId, pack) {
    await connection.query(
      "INSERT INTO package_landscape (package_id, landscape_id) VALUES ?",
      [pack.landscape_ids.map((landscapeId) => [packageId, landscapeId])],
    );
    await connection.query(
      "INSERT INTO step (package_id, day_number, step_title, step_description) VALUES ?",
      [
        pack.steps.map((step) => [
          packageId,
          step.day_number,
          step.step_title,
          step.step_description ?? null,
        ]),
      ],
    );
  }

  async #inTransaction(work) {
    const connection = await this.database.getConnection();
    try {
      await connection.beginTransaction();
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }
}

module.exports = PackageManager;
