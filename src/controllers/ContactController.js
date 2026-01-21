const { Contact } = require('../models');

exports.createContact = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).send({ message: "All fields are required!" });
        }

        await Contact.create({ name, email, message });
        res.status(201).send({ message: "Message sent successfully!" });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getContacts = async (req, res) => {
    try {
        const contacts = await Contact.findAll({ order: [['createdAt', 'DESC']] });
        res.send(contacts);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
