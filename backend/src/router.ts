import { Router } from "express";
import itemControllers from "./controllers/itemControllers.js";

const router = Router();

router.get("/items", itemControllers.browse);
router.get("/items/:id", itemControllers.read);
router.put("/items/:id", itemControllers.edit);
router.post("/items", itemControllers.add);
router.delete("/items/:id", itemControllers.destroy);

export default router;