const express = require("express");

const router = express.Router();

const itemControllers = require("./controllers/itemControllers");
const userControllers = require("./controllers/userControllers");
const validate = require("./middlewares/validate");
const { userSchema, updateUserSchema } = require("./validators/userSchemas");

router.get("/items", itemControllers.browse);
router.get("/items/:id", itemControllers.read);
router.put("/items/:id", itemControllers.edit);
router.post("/items", itemControllers.add);
router.delete("/items/:id", itemControllers.destroy);

router.get("/users", userControllers.browse);
router.get("/users/:id", userControllers.read);
router.post("/users", validate(userSchema), userControllers.add);
router.put("/users/:id", validate(updateUserSchema), userControllers.edit);
router.delete("/users/:id", userControllers.destroy);


module.exports = router;
