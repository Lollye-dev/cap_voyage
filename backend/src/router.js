const express = require("express");

const { requireAuth } = require("./middlewares/auth.middleware");
const { requireAdmin } = require("./middlewares/admin.middleware");
const validate = require("./middlewares/validate");
const packageControllers = require("./controllers/packageControllers");
const {
  packageBodySchema,
  publicationBodySchema,
  idParamsSchema,
  catalogueQuerySchema,
  adminCatalogueQuerySchema,
} = require("./validators/packageSchemas");

const router = express.Router();
const adminRouter = express.Router();

router.get(
  "/packages",
  validate(catalogueQuerySchema, "query"),
  packageControllers.browse,
);
router.get(
  "/packages/:id",
  validate(idParamsSchema, "params"),
  packageControllers.read,
);

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  "/packages",
  validate(adminCatalogueQuerySchema, "query"),
  packageControllers.browseAdmin,
);
adminRouter.get(
  "/packages/:id",
  validate(idParamsSchema, "params"),
  packageControllers.readAdmin,
);
adminRouter.post(
  "/packages",
  validate(packageBodySchema),
  packageControllers.add,
);
adminRouter.put(
  "/packages/:id",
  validate(idParamsSchema, "params"),
  validate(packageBodySchema),
  packageControllers.edit,
);
adminRouter.patch(
  "/packages/:id/publication",
  validate(idParamsSchema, "params"),
  validate(publicationBodySchema),
  packageControllers.publish,
);
adminRouter.delete(
  "/packages/:id",
  validate(idParamsSchema, "params"),
  packageControllers.destroy,
);

router.use("/admin", adminRouter);

module.exports = router;
