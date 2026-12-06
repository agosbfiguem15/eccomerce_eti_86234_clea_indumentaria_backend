import { MercadoPagoConfig, Preference, Payment } from "mercadopago";
import "dotenv/config";

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
});

export const preference = new Preference(client);

export const payment = new Payment(client);