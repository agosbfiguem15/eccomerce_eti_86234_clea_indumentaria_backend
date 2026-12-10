import User from "../models/user.model.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const SALT_ROUNDS = 10

export async function createUser(req, res) {
  try {
    const {
      name,
      password,
      email,
      image,
      bornDate,
      country,
      province,
      message
    } = req.body;

    if (typeof password !== "string" ||
      !/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9]{6,100}$/.test(password)) {
      return res.status(400).send({
        success: false,
        message: "La contraseña debe tener entre 6 y 100 caracteres, una mayúscula, una minúscula y un número"
      });
    }

    const newUser = new User({
      name,
      password,
      email,
      image,
      bornDate,
      country,
      province,
      message,
      role: "client"
    });

    newUser.password = await bcrypt.hash(password, SALT_ROUNDS);
    await newUser.save();
    return res.status(201).send({
      success: true,
      message: "Usuario creado correctamente"
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).send({
        success: false,
        message: "El correo electrónico ya está registrado"
      });
    }

    if (error.name === "ValidationError") {

      return res.status(400).send({
        success: false,
        message: "Error de validación"
      });
    }

    return res.status(500).send({
      success: false,
      message: "Error al crear el usuario"
    });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).send({
        success: false,
        message: "Faltan campos obligatorios"
      });
    }
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).send({
        success: false,
        message: "Credenciales incorrectas"
      });
    }
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(400).send({
        success: false,
        message: "Credenciales incorrectas"
      });
    }
    user.password = undefined
    const SECRET = process.env.JWT_SECRET
    const token = jwt.sign(user.toObject(), SECRET, { expiresIn: "1d", algorithm: "HS256" })
    return res.status(200).send({
      success: true,
      message: "Usuario logueado",
      user: user,
      token
    })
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
      message: "Error al loguear el usuario"
    });
  }

}

export async function getUserById(req, res) {
  try {
    const { id } = req.params;
    const authUserId = req.user._id;
    if (id !== authUserId && req.user.role !== "admin") {
      return res.status(403).send({
        success: false,
        message: "No tienes permiso para acceder a este usuario"
      });
    }
    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Usuario no encontrado"
      });
    }
    return res.status(200).send({
      success: true,
      user
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error al obtener el usuario"
    });
  }
}

export async function getUsers(req, res) {
  try {
    const users = await User.find().select("-password");
    return res.status(200).send(users);
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error al obtener los usuarios"
    });
  }
}

export async function updateUser(req, res) {
  try {
    const { id } = req.params;

    if (id !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).send({
        success: false,
        message: "No tienes permiso para actualizar este usuario"
      });
    }

    const {
      name,
      email,
      password,
      bornDate,
      country,
      province,
      message
    } = req.body;

    const data = {
      name,
      email,
      bornDate,
      country,
      province,
      message
    };

    if (password !== undefined && password !== "") {

      if (typeof password !== "string" ||
        !/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9]{6,100}$/.test(password)) {
        return res.status(400).send({
          success: false,
          message: "La contraseña debe tener entre 6 y 100 caracteres, una mayúscula, una minúscula y un número"
        });
      }
      data.password = await bcrypt.hash(password, SALT_ROUNDS);
    }

    const user = await User.findByIdAndUpdate(
      id,
      data,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Usuario no encontrado"
      });
    }

    return res.status(200).send({
      success: true,
      message: "Usuario actualizado correctamente",
      user
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).send({
        success: false,
        message: "El correo electrónico ya está registrado"
      });
    }

    if (error.name === "ValidationError" ||
      error.name === "CastError") {
      return res.status(400).send({
        success: false,
        message: "Error de validación"
      });
    }

    return res.status(500).send({
      success: false,
      message: "Error al actualizar el usuario"
    });
  }
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    if (id === String(req.user._id)) {
      return res.status(400).send({
        success: false,
        message: "No puedes eliminar tu propia cuenta"
      });
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Usuario no encontrado"
      });
    }
    return res.status(200).send({
      success: true,
      message: "Usuario eliminado correctamente"
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error al eliminar el usuario"
    });
  }
}