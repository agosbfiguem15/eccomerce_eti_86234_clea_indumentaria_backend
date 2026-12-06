import { Router } from "express";
import { createOrder, verifyPayment, getOrders} from "../controllers/order.controller.js";
import { authenticate } from "../middleware/authentication.js";

const router = Router();

router.get("/orders", authenticate, getOrders);
router.post("/orders", authenticate, createOrder);
router.post("/orders/payment/:paymentId", authenticate, verifyPayment);

export default router;