import mongoose from "mongoose";

const { Schema } = mongoose;

const orderSchema = new Schema({
  total: {
    type: Number,
    required: true,
    min: 0
  },
  products: [
    {
      product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true
      },
      price: {
        type: Number,
        required: true,
        min: 0
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: {
          validator: Number.isInteger,
          message: "La cantidad debe ser un número entero"
        }
      }
    }
  ],
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: [
      "pending",
      "inprogress",
      "completed",
      "delivered",
      "shipped",
      "cancelled"
    ],
    default: "pending"
  },
  paymentId: {
    type: String,
    unique: true,
    sparse: true
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "approved", "rejected", "cancelled", "refunded"],
    default: "pending"
  },
  mpOrderId: {
    type: String
  },
  checkout_url: {
    type: String
  },
  paidAt: {
    type: Date
  },
  stockDiscounted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model("Order", orderSchema);