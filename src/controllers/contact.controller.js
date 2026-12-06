import Contact from "../models/contact.model.js";

export const createContact = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        await Contact.create({
            name,
            email,
            subject,
            message
        });

        return res.status(201).send({
            message: "Mensaje enviado correctamente"
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).send({
                message: error.message
            });
        }

        return res.status(500).send({
            message: "Error al enviar el mensaje"
        });
    }
};


