const models = require("../models");

const browse = async (req, res, next) => {
  try {
    const formules = await models.formule.findAll({
      filters: req.validated.query,
    });
    res.json(formules);
  } catch (err) {
    next(err);
  }
};

const read = async (req, res, next) => {
  try {
    const formule = await models.formule.find(req.validated.params.id);
    if (!formule) {
      return res.status(404).json({ message: "Formule introuvable." });
    }
    return res.json(formule);
  } catch (err) {
    return next(err);
  }
};

const browseAdmin = async (req, res, next) => {
  try {
    const formules = await models.formule.findAll({
      filters: req.validated.query,
      includeUnpublished: true,
    });
    res.json(formules);
  } catch (err) {
    next(err);
  }
};

const readAdmin = async (req, res, next) => {
  try {
    const formule = await models.formule.find(req.validated.params.id, {
      includeUnpublished: true,
    });
    if (!formule) {
      return res.status(404).json({ message: "Formule introuvable." });
    }
    return res.json(formule);
  } catch (err) {
    return next(err);
  }
};

const add = async (req, res, next) => {
  try {
    const id = await models.formule.insert(req.validated.body);
    const created = await models.formule.find(id, { includeUnpublished: true });
    res.location(`/formules/${id}`).status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const edit = async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const updated = await models.formule.update(id, req.validated.body);
    if (!updated) {
      return res.status(404).json({ message: "Formule introuvable." });
    }
    const formule = await models.formule.find(id, { includeUnpublished: true });
    return res.json(formule);
  } catch (err) {
    return next(err);
  }
};

const destroy = async (req, res, next) => {
  try {
    const deleted = await models.formule.delete(req.validated.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Formule introuvable." });
    }
    return res.sendStatus(204);
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Cette formule a des demandes de réservation : elle ne peut pas être supprimée. Dépubliez-la à la place.",
      });
    }
    return next(err);
  }
};

module.exports = { browse, read, browseAdmin, readAdmin, add, edit, destroy };
