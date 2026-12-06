import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minLength: 3,
    maxLength: 50,
    trim: true
  },
  email: {
    type: String,
    unique: true,
    index: true,
    required: true,
    minLength: 2,
    maxLength: 150,
    trim: true,
    lowercase: true,
    match: [
      /^[\w.-]+@([\w-]+\.)+[\w-]{2,}$/,
      "Por favor ingresa un email válido"
    ]
  },
  password: {
    type: String,
    required: true,
    minLength: 4,
    maxLength: 128
  },
  role: {
    type: String,
    default: "client",
    enum: ["admin", "client"]
  },
  bornDate: {
    type: Date,
    validate: {
      validator: function (fechaNacimiento) {
        if (!fechaNacimiento) return true;
        return fechaNacimiento < new Date();
      },
      message: "La fecha de nacimiento debe ser anterior a la fecha actual"
    }
  },
  image: {
    type: String
  },
  country: {
  type: String,
  required: true,
  trim: true
},
province: {
  type: String,
  required: true,
  trim: true
},
message: {
  type: String,
  maxLength: 1000,
  trim: true
},
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;