import Category from "../models/category.model.js";

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    return res.status(200).send({
      success: true,
      categories
    });

  } catch (error) {
    return res.status(500).send({
      message: `Error al obtener las categorías: ${error}`
    });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    const category = await Category.create({ name });

    return res.status(201).send({
      success: true,
      message: "Categoría creada correctamente",
      category
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(400).send({
        message: "La categoría ya existe"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).send({
        message: error.message
      });
    }

    return res.status(500).send({
      message: "Error al crear la categoría"
    });
  }
};