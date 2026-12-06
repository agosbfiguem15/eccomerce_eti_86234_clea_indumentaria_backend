import { Router } from "express";
import {
  getCategories,
  createCategory
} from "../controllers/category.controller.js";

import {
  authenticate,
  isAdmin
} from "../middleware/authentication.js";

const router = Router();

router.get("/categories", getCategories);
router.post("/categories", authenticate, isAdmin, createCategory);

export default router;