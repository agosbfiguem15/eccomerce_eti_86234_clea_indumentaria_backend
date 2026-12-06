import mongoose from "mongoose";

const { Schema } = mongoose;

const contactSchema = new Schema({
    name: {
        type: String,
        required: [true, "El nombre es obligatorio"],
        trim: true,
        maxlength: 50
    },
    email: {
        type: String,
        required: [true, "El correo electrónico es obligatorio"],
        trim: true,
        lowercase: true,
        maxlength: 100,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "El correo electrónico no es válido"
        ]
    },
    subject: {
        type: String,
        required: [true, "El asunto es obligatorio"],
        trim: true,
        maxlength: 100
    },
    message: {
        type: String,
        required: [true, "El mensaje es obligatorio"],
        trim: true,
        minlength: 20,
        maxlength: 1000
    }
}, {
    timestamps: true
});

export default mongoose.model("Contact", contactSchema);