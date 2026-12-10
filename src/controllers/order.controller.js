import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import mongoose from "mongoose";
import axios from "axios";

const MERCADOPAGO_URL = "https://api.mercadopago.com/v1/orders";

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

    const orderId = order._id.toString();
    const token = process.env.MP_ACCESS_TOKEN;

    const body = {
      type: "online",
      total_amount: totalChecked.toFixed(2),
      processing_mode: "manual",
      external_reference: orderId,
      payer: {
        email: req.user.email
      },
      items: orderProducts.map((product) => ({
        title: product.name,
        quantity: product.quantity,
        unit_price: Number(product.price).toFixed(2)
      })),
      config: {
        online: {
          success_url: `${process.env.FRONTEND_URL}/payment/success/${orderId}`,
          failure_url: `${process.env.FRONTEND_URL}/payment/failure/${orderId}`,
          pending_url: `${process.env.FRONTEND_URL}/payment/pending/${orderId}`,
          auto_return: "approved"
        }
      }
    };

    const mpResponse = await axios.post(MERCADOPAGO_URL, body, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Idempotency-Key": orderId
      }
    });

    order.mpOrderId = mpResponse.data.id;
    order.checkout_url = mpResponse.data.checkout_url;

    await order.save();

    return res.status(201).send({
      success: true,
      message: "Orden creada correctamente",
      order,
      paymentUrl: order.checkout_url
    });

  } catch (error) {
    console.dir(error.response?.data || error.message, {
      depth: null
    });

    return res.status(500).send({
      success: false,
      message: "Error al procesar la orden",
      error: error.message
    });
  }
};

export const synchronizePayment = async (order) => {
  const session = await mongoose.startSession();

  try {
    const token = process.env.MP_ACCESS_TOKEN;

    const { data } = await axios.get(
      `${MERCADOPAGO_URL}/${order.mpOrderId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (
      data.external_reference !== String(order._id) ||
      Math.round(Number(data.total_amount) * 100) !==
      Math.round(order.total * 100) ||
      data.currency !== "ARS"
    ) {
      throw new Error(
        "Los datos del pago no coinciden con la orden"
      );
    }

    const isApproved =
      data.status === "processed" &&
      data.status_detail === "accredited";

    const payments = data.transactions?.payments || [];

    const lastPayment = payments.reduce(
      (latest, current) =>
        !latest || current.attempt_number > latest.attempt_number
          ? current
          : latest,
      null
    );

    const isRejected =
      !isApproved && lastPayment?.status === "failed";

    if (isApproved) {

      if (
        Math.round(Number(data.total_paid_amount) * 100) !==
        Math.round(order.total * 100)
      ) {
        throw new Error("El importe pagado no coincide");
      }

      await session.withTransaction(async () => {

        const currentOrder = await Order.findById(
          order._id
        ).session(session);

        if (!currentOrder) {
          throw new Error("Orden no encontrada");
        }

        if (currentOrder.stockDiscounted) {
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
            throw new Error(
              "Stock insuficiente para completar la orden"
            );
          }
        }

        currentOrder.paymentStatus = "approved";
        currentOrder.status = "inprogress";
        currentOrder.paidAt = new Date();
        currentOrder.stockDiscounted = true;

        await currentOrder.save({ session });
      });
    }

    if (isRejected) {
      await Order.updateOne(
        {
          _id: order._id,
          stockDiscounted: false,
          paymentStatus: { $ne: "approved" }
        },
        {
          $set: { paymentStatus: "rejected" }
        }
      );
    }

    return {
      success: true,
      status: isApproved
        ? "approved"
        : isRejected
          ? "rejected"
          : data.status,
      statusDetail:
        lastPayment?.status_detail || data.status_detail,
      total: Number(data.total_amount),
      orderId: order._id
    };

  } finally {
    await session.endSession();
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).send({
        success: false,
        message: "ID de orden inválido"
      });
    }

    const order = await Order.findOne({
      _id: id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).send({
        success: false,
        message: "Orden no encontrada"
      });
    }

    if (!order.mpOrderId) {
      return res.status(400).send({
        success: false,
        message: "La orden no tiene un ID de Mercado Pago"
      });
    }

    const result = await synchronizePayment(order);

    return res.status(200).send(result);

  } catch (error) {
    console.error(error.response?.data || error.message);

    return res.status(500).send({
      success: false,
      message: "Error al verificar el pago"
    });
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