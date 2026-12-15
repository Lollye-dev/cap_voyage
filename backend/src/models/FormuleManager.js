const AbstractManager = require("./AbstractManager");

const SORT_SQL = {
  price_asc: "f.price_per_person ASC",
  price_desc: "f.price_per_person DESC",
  duration_asc: "f.duration_days ASC",
  duration_desc: "f.duration_days DESC",
};

const SELECT_FORMULE = `
  SELECT f.*,
         d.name_fr AS destination_name,
         d.country_code AS destination_country_code,
         d.region AS destination_region,
         (SELECT GROUP_CONCAT(p.name_fr ORDER BY p.name_fr SEPARATOR ',')
            FROM formule_paysage fp
            JOIN paysages p ON p.id = fp.paysage_id
           WHERE fp.formule_id = f.id) AS paysages
    FROM formules f
    JOIN destinations d ON d.id = f.destination_id`;

const toFormule = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  pricePerPerson: Number(row.price_per_person),
  durationDays: row.duration_days,
  flightHours: row.flight_hours === null ? null : Number(row.flight_hours),
  seasonStart: row.season_start,
  seasonEnd: row.season_end,
  climate: row.climate,
  ambiance: row.ambiance,
  cuisine: row.cuisine,
  familyFriendly: Boolean(row.family_friendly),
  isPublished: Boolean(row.is_published),
  imageUrl: row.image_url,
  destination: {
    id: row.destination_id,
    name: row.destination_name,
    countryCode: row.destination_country_code,
    region: row.destination_region,
  },
  paysages: row.paysages ? row.paysages.split(",") : [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

class FormuleManager extends AbstractManager {
  constructor() {
    super({ table: "formules" });
  }

  async findAll({ filters = {}, includeUnpublished = false } = {}) {
    const conditions = [];
    const values = [];

    if (!includeUnpublished) {
      conditions.push("f.is_published = TRUE");
    }
    if (filters.region) {
      conditions.push("d.region = ?");
      values.push(filters.region);
    }
    if (filters.paysage) {
      conditions.push(`EXISTS (
        SELECT 1 FROM formule_paysage fp
          JOIN paysages p ON p.id = fp.paysage_id
         WHERE fp.formule_id = f.id AND p.name_fr = ?)`);
      values.push(filters.paysage);
    }
    if (filters.maxPrice !== undefined) {
      conditions.push("f.price_per_person <= ?");
      values.push(filters.maxPrice);
    }
    if (filters.minDays !== undefined) {
      conditions.push("f.duration_days >= ?");
      values.push(filters.minDays);
    }
    if (filters.maxDays !== undefined) {
      conditions.push("f.duration_days <= ?");
      values.push(filters.maxDays);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy = SORT_SQL[filters.sort] ?? "f.created_at DESC, f.id DESC";

    const [rows] = await this.database.query(
      `${SELECT_FORMULE} ${where} ORDER BY ${orderBy}`,
      values,
    );
    return rows.map(toFormule);
  }

  async find(id, { includeUnpublished = false } = {}) {
    const publishedOnly = includeUnpublished ? "" : "AND f.is_published = TRUE";
    const [rows] = await this.database.query(
      `${SELECT_FORMULE} WHERE f.id = ? ${publishedOnly}`,
      [id],
    );
    if (rows.length === 0) {
      return null;
    }

    const [etapes] = await this.database.query(
      `SELECT day_number AS dayNumber, title, description
         FROM etapes
        WHERE formule_id = ?
        ORDER BY day_number`,
      [id],
    );

    return { ...toFormule(rows[0]), etapes };
  }

  async insert(formule) {
    return this.#inTransaction(async (connection) => {
      const [result] = await connection.query(
        `INSERT INTO formules
           (title, description, destination_id, price_per_person, duration_days,
            flight_hours, season_start, season_end, climate, ambiance, cuisine,
            family_friendly, is_published, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        this.#columnValues(formule),
      );
      const id = result.insertId;

      await this.#insertChildren(connection, id, formule);
      return id;
    });
  }

  async update(id, formule) {
    return this.#inTransaction(async (connection) => {
      const [result] = await connection.query(
        `UPDATE formules
            SET title = ?, description = ?, destination_id = ?, price_per_person = ?,
                duration_days = ?, flight_hours = ?, season_start = ?, season_end = ?,
                climate = ?, ambiance = ?, cuisine = ?, family_friendly = ?,
                is_published = ?, image_url = ?
          WHERE id = ?`,
        [...this.#columnValues(formule), id],
      );
      if (result.affectedRows === 0) {
        return false;
      }

      await connection.query(
        "DELETE FROM formule_paysage WHERE formule_id = ?",
        [id],
      );
      await connection.query("DELETE FROM etapes WHERE formule_id = ?", [id]);
      await this.#insertChildren(connection, id, formule);
      return true;
    });
  }

  async delete(id) {
    const [result] = await super.delete(id);
    return result.affectedRows > 0;
  }

  #columnValues(formule) {
    return [
      formule.title,
      formule.description,
      formule.destinationId,
      formule.pricePerPerson,
      formule.durationDays,
      formule.flightHours ?? null,
      formule.seasonStart,
      formule.seasonEnd,
      formule.climate,
      formule.ambiance,
      formule.cuisine,
      formule.familyFriendly,
      formule.isPublished,
      formule.imageUrl ?? null,
    ];
  }

  async #insertChildren(connection, formuleId, formule) {
    await connection.query(
      "INSERT INTO formule_paysage (formule_id, paysage_id) VALUES ?",
      [formule.paysageIds.map((paysageId) => [formuleId, paysageId])],
    );
    await connection.query(
      "INSERT INTO etapes (formule_id, day_number, title, description) VALUES ?",
      [
        formule.etapes.map((etape) => [
          formuleId,
          etape.dayNumber,
          etape.title,
          etape.description ?? null,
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

module.exports = FormuleManager;
