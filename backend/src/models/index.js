const database = require("../../database/client");

const models = {};

const PackageManager = require("./PackageManager");

models.package = new PackageManager();
models.package.setDatabase(database);

const handler = {
  get(obj, prop) {
    if (prop in obj) {
      return obj[prop];
    }

    const pascalize = (string) =>
      string.slice(0, 1).toUpperCase() + string.slice(1);

    throw new ReferenceError(
      `models.${prop} is not defined. Did you create ${pascalize(prop)}Manager.js, and did you register it in backend/src/models/index.js?`,
    );
  },
};

module.exports = new Proxy(models, handler);
