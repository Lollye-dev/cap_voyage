const models = require("../models");

const notFound = (res) =>
  res
    .status(404)
    .json({ error: { status: 404, message: "Formule introuvable." } });

const browse = async (req, res, next) => {
  try {
    const packages = await models.package.findAll({
      filters: req.validated.query,
    });
    res.json(packages);
  } catch (err) {
    next(err);
  }
};

const read = async (req, res, next) => {
  try {
    const pack = await models.package.find(req.validated.params.id);
    if (!pack) {
      return notFound(res);
    }
    return res.json(pack);
  } catch (err) {
    return next(err);
  }
};

const browseAdmin = async (req, res, next) => {
  try {
    const packages = await models.package.findAll({
      filters: req.validated.query,
      includeUnpublished: true,
    });
    res.json(packages);
  } catch (err) {
    next(err);
  }
};

const readAdmin = async (req, res, next) => {
  try {
    const pack = await models.package.find(req.validated.params.id, {
      includeUnpublished: true,
    });
    if (!pack) {
      return notFound(res);
    }
    return res.json(pack);
  } catch (err) {
    return next(err);
  }
};

const add = async (req, res, next) => {
  try {
    const id = await models.package.insert(req.validated.body);
    const created = await models.package.find(id, { includeUnpublished: true });
    res.location(`/api/packages/${id}`).status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const edit = async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const updated = await models.package.update(id, req.validated.body);
    if (!updated) {
      return notFound(res);
    }
    const pack = await models.package.find(id, { includeUnpublished: true });
    return res.json(pack);
  } catch (err) {
    return next(err);
  }
};

const publish = async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const { is_published: isPublished } = req.validated.body;
    const found = await models.package.setPublished(id, isPublished);
    if (!found) {
      return notFound(res);
    }
    return res.json({ id, is_published: isPublished });
  } catch (err) {
    return next(err);
  }
};

const destroy = async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const outcome = await models.package.deleteOrUnpublish(id);
    if (!outcome) {
      return notFound(res);
    }
    if (outcome === "unpublished") {
      return res.json({
        id,
        is_published: false,
        message:
          "Cette formule a des demandes de réservation : elle a été dépubliée au lieu d'être supprimée.",
      });
    }
    return res.sendStatus(204);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  browse,
  read,
  browseAdmin,
  readAdmin,
  add,
  edit,
  publish,
  destroy,
};
