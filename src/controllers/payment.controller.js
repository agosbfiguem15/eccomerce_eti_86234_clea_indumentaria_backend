import { createOrder, synchronizePayment } from "./order.controller.js";
import Order from "../models/order.model.js";

export const createPreference = createOrder;

export const webhook = async (req, res) => {
  try {
    const { type, data } = req.body;

    if (type !== "order" || !data?.id) {
      return res.sendStatus(200);
    }

    const order = await Order.findOne({
      mpOrderId: data.id
    });

    if (!order) {
      return res.sendStatus(404);
    }

    await synchronizePayment(order);

    return res.sendStatus(200);

  } catch (error) {
    console.error("Error en webhook:", error.message);

    return res.sendStatus(500);
  }
};