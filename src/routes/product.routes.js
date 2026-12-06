import { Router  } from "express"
import { createProduct, deleteProduct, getProducts, getProductsById, updateProduct } from "../controllers/product.controller.js"
import { authenticate, isAdmin } from "../middleware/authentication.js"
import upload from "../middleware/upload.js"

const router = Router()

router.get("/products", getProducts)
router.get("/products/:id", getProductsById)
router.put("/products/:id", authenticate, isAdmin, upload, updateProduct)
router.post("/products", authenticate, isAdmin, upload, createProduct)
router.delete("/products/:id", authenticate, isAdmin, deleteProduct)

export default router