const express = require("express");

const router = express.Router();

const { verifyToken, requireAdmin } = require("./middlewares/auth");
const validate = require("./middlewares/validate");
const formuleControllers = require("./controllers/formuleControllers");
const {
  formuleBodySchema,
  idParamsSchema,
  catalogueQuerySchema,
} = require("./validators/formuleSchemas");

router.get(
  "/formules",
  validate(catalogueQuerySchema, "query"),
  formuleControllers.browse,
);
router.get(
  "/formules/:id",
  validate(idParamsSchema, "params"),
  formuleControllers.read,
);

router.get(
  "/admin/formules",
  verifyToken,
  requireAdmin,
  validate(catalogueQuerySchema, "query"),
  formuleControllers.browseAdmin,
);
router.get(
  "/admin/formules/:id",
  verifyToken,
  requireAdmin,
  validate(idParamsSchema, "params"),
  formuleControllers.readAdmin,
);
router.post(
  "/admin/formules",
  verifyToken,
  requireAdmin,
  validate(formuleBodySchema),
  formuleControllers.add,
);
router.put(
  "/admin/formules/:id",
  verifyToken,
  requireAdmin,
  validate(idParamsSchema, "params"),
  validate(formuleBodySchema),
  formuleControllers.edit,
);
router.delete(
  "/admin/formules/:id",
  verifyToken,
  requireAdmin,
  validate(idParamsSchema, "params"),
  formuleControllers.destroy,
);

module.exports = router;
