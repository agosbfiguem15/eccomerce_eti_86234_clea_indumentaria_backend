import { Router } from "express";
import { createPreference, webhook} from "../controllers/payment.controller.js";
import { authenticate } from "../middleware/authentication.js";

const router = Router();

router.post("/payment/create-preference", authenticate, createPreference);
router.post("/payment/webhook", webhook);

export default router;