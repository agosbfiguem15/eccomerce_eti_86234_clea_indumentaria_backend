import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import mongoose from "mongoose";
import { preference, payment } from "../config/mercadopago.js";

export const createOrder = async (req, res) => {
  try {
    const { items: productos, total } = req.body;

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).send({
        message: "Debes enviar al menos un producto"
      });
    }

    const orderProducts = [];
    let totalChecked = 0;

    for (const item of productos) {

      if (!mongoose.isValidObjectId(item?.product)) {
        return res.status(400).send({
          message: "ID de producto inválido"
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).send({
          message: "Cantidad inválida"
        });
      }

      const dbProduct = await Product.findById(item.product);

      if (!dbProduct) {
        return res.status(404).send({
          message: `Producto no encontrado: ${item.product}`
        });
      }

      const productoRepetido = orderProducts.some(
        (product) => String(product.product) === String(dbProduct._id)
      );

      if (productoRepetido) {
        return res.status(400).send({
          message: "No se permiten productos duplicados"
        });
      }

      if (dbProduct.stock < quantity) {
        return res.status(400).send({
          message: `Stock insuficiente para: ${dbProduct.name}`
        });
      }

      orderProducts.push({
        product: dbProduct._id,
        price: dbProduct.price,
        quantity,
        name: dbProduct.name
      });

      totalChecked += dbProduct.price * quantity;
    }

    if (Math.round(Number(total) * 100) !== Math.round(totalChecked * 100)) {
      return res.status(400).send({
        message: "El total no coincide"
      });
    }

    const order = await Order.create({
      total: totalChecked,
      products: orderProducts,
      user: req.user._id,
      status: "pending"
    });

    const paymentPreference = await preference.create({
      body: {
        items: orderProducts.map((item) => ({
          id: String(item.product),
          title: item.name,
          quantity: item.quantity,
          unit_price: Number(item.price),
          currency_id: "ARS"
        })),
        external_reference: String(order._id),
        back_urls: {
          success: `${process.env.FRONTEND_URL}/payment/success`,
          failure: `${process.env.FRONTEND_URL}/payment/failure`,
          pending: `${process.env.FRONTEND_URL}/payment/pending`
        }
      }
    });

    return res.status(201).send({
      success: true,
      message: "Orden creada correctamente",
      order,
      preferenceId: paymentPreference.id,
      paymentUrl: paymentPreference.init_point
    });

  } catch (error) {
    return res.status(500).send({
      success: false,
      message: "Error al procesar la orden",
      error: error.message
    });
  }
};

export const verifyPayment = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { paymentId } = req.params;

    const paymentData = await payment.get({
      id: paymentId
    });

    const order = await Order.findOne({
      _id: paymentData.external_reference,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).send({
        success: false,
        message: "Orden no encontrada"
      });
    }

    if (
      Math.round(paymentData.transaction_amount * 100) !==
      Math.round(order.total * 100) ||
      paymentData.currency_id !== "ARS"
    ) {
      return res.status(400).send({
        success: false,
        message: "El importe o la moneda del pago no coincide"
      });
    }

    if (paymentData.status === "approved") {

      await session.withTransaction(async () => {

        const currentOrder = await Order.findById(
          order._id
        ).session(session);

        if (currentOrder.stockDiscounted) {
          if (currentOrder.paymentId !== String(paymentData.id)) {
            throw new Error("La orden ya tiene otro pago registrado");
          }
          return;
        }

        for (const item of currentOrder.products) {

          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.product,
              stock: { $gte: item.quantity }
            },
            {
              $inc: { stock: -item.quantity }
            },
            { session, new: true }
          );

          if (!updatedProduct) {
            throw new Error("Stock insuficiente para completar la orden");
          }
        }

        currentOrder.paymentId = String(paymentData.id);
        currentOrder.paymentStatus = "approved";
        currentOrder.status = "inprogress";
        currentOrder.paidAt = new Date(paymentData.date_approved);
        currentOrder.stockDiscounted = true;

        await currentOrder.save({ session });
      });
    }

    return res.status(200).send({
      success: true,
      paymentId: paymentData.id,
      status: paymentData.status,
      statusDetail: paymentData.status_detail,
      total: paymentData.transaction_amount,
      orderId: order._id
    });

  } catch (error) {
    return res.status(500).send({
      success: false,
      message: `Error al verificar el pago: ${error}`
    });

  } finally {
    await session.endSession();
  }
};

export const getOrders = async (req, res) => {
  try {
    const filter = req.user.role === "admin"
      ? {}
      : { user: req.user._id };

    const orders = await Order.find(filter)
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).send({
      success: true,
      orders
    });

  } catch (error) {
    return res.status(500).send({
      success: false,
      message: `Error al obtener las órdenes: ${error}`
    });
  }
};