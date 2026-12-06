import { createOrder } from "./order.controller.js";

export const createPreference = createOrder;

export const webhook = async (req, res) => {

  if (req.body?.type === "payment") {
    console.log("Notificación de Mercado Pago:", req.body.data?.id);
  }

  return res.sendStatus(200);
};