import Product from "../models/product.model.js"
import { v2 as cloudinary } from "cloudinary";

export async function getProducts(req, res) {
  try {
    const products = await Product.find();
    return res.status(200).send({
      success: true,
      message: "Productos obtenidos correctamente",
      products: products
    })
  } catch (error) {
    console.log(error)
    return res.status(500).send({
      success: false,
      message: "Error al obtener los productos"
    });
  }
}

export async function getProductsById(req, res) {
  try {
    const id = req.params.id
    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).send({
        success: false,
        message: "Producto no encontrado"
      });
    }
    return res.status(200).send({
      success: true,
      message: "Obteniendo productos por ID",
      product: product
    })
  } catch (error) {
    console.log(error)
    return res.status(500).send({
      success: false,
      message: "Error al obtener el producto"
    });
  }
}

export async function createProduct(req, res) {
  try {
    const imageUrl = req.file ? await uploadProductImage(req, res) : undefined;
    req.body.createdAt = undefined;
    req.body.updatedAt = undefined;
    const newProduct = Product({ ...req.body, image: imageUrl })
    console.log(newProduct);
    await newProduct.save();
    return res.status(201).send({
      success: true,
      newProduct: newProduct,
      message: "Producto creado correctamente"
    });
  } catch (error) {
    console.log(error);
    if (error.name === "ValidationError") {
      return res.status(400).send({
        success: false,
        message: "Error de validación"
      });
    }
    return res.status(500).send({
      success: false,
      message: "Error al crear el producto"
    });
  }
}

export async function updateProduct(req, res) {
  try {
    const id = req.params.id
    if (req.file) {
      const imageUrl = await uploadProductImage(req, res);
      req.body.image = imageUrl;
    }
    const updateProduct = await Product.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
    if (!updateProduct) {
      return res.status(404).send({
        success: false,
        message: "Producto no encontrado"
      });
    }
    return res.status(200).send({
      success: true,
      message: "Producto actualizado correctamente",
      updateProduct: updateProduct
    })
  } catch (error) {
    console.log(error);

    if (error.name === "ValidationError" ||
      error.name === "CastError") {
      return res.status(400).send({
        success: false,
        message: "Error de validación"
      });
    }

    return res.status(500).send({
      success: false,
      message: "Error al actualizar el producto"
    });
  }
}

export async function deleteProduct(req, res) {
  try {
    const id = req.params.id
    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).send({
        success: false,
        message: "Producto no encontrado"
      });
    }
    return res.status(200).send({
      success: true,
      message: "Producto eliminado correctamente",
      product: deletedProduct
    })
  } catch (error) {
    console.log(error)
    return res.status(500).send({
      success: false,
      message: "Error al eliminar el producto"
    });
  }
}

async function uploadProductImage(req, res) {

  const file = req.file;

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET
  });

  return new Promise((resolve, reject) => {

    const stream = cloudinary.uploader.upload_stream(
      { folder: "Integrador/products" },
      function (error, result) {
        if (error) {
          return reject(error);
        }

        return resolve(result.secure_url);
      }
    );

    stream.end(file.buffer);
  
  });
}
