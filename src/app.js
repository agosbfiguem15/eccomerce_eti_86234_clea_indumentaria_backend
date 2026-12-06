import express from "express";
import productRoutes from "./routes/product.routes.js"
import userRoutes from "./routes/user.routes.js"
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import cors from "cors"

const app = express();

app.use(cors())
app.use(express.json());
app.use(productRoutes);
app.use(userRoutes);
app.use(orderRoutes);
app.use(paymentRoutes);
app.use(categoryRoutes);
app.use(contactRoutes);

export default app;