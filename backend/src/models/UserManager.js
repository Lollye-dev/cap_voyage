const AbstractManager = require("./AbstractManager");

class UserManager extends AbstractManager {
    constructor() {
        super({ table: "user" });
    }

    insert(user) {
        return this.database.query(
            `insert into ${this.table} (email, password_hash, firstname, lastname, telephone, gdpr_consent_date) values (?, ?, ?, ?, ?, ?)`,
            [user.email, user.password_hash, user.firstname, user.lastname, user.telephone, user.gdpr_consent_date]
        );
    }

    update(user) {
        return this.database.query(
            `update ${this.table} set email = ?, password_hash = ?, firstname = ?, lastname = ?, telephone = ?, gdpr_consent_date = ? where id = ?`,
            [user.email, user.password_hash, user.firstname, user.lastname, user.telephone, user.gdpr_consent_date, user.id]
        );
    } 
}

module.exports = UserManager;