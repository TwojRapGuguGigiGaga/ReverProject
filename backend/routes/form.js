const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const formSchema = new mongoose.Schema({
    name: { type: String, required: true },
    nip: { type: String, required: true },
    regon: { type: String, required: true },
    phone: { type: String, required: true },
    adress: { type: String, required: true },
    userId: { type: String, required: true },
});

const Form = mongoose.model('Form', formSchema);

router.get('/', async (req, res) => {
    const formData = await Form.find();
    res.json({ 'form-data': formData });
});

router.post('/add', async (req, res) => {
    const { name, nip, regon, phone, adress, userId } = req.body;
    const existingCompanyForm = await Form.findOne({ nip });
    const existringUserForm = await Form.findOne({ userId });
    
    if (!existingCompanyForm && !existringUserForm) {
        const newForm = new Form({ name, nip, regon, phone, adress, userId});
        await newForm.save();
        res.status(201).json(newForm);
    }
})

router.get('/:userId', async (req, res) => {
    const { userId } = req.params;
    const formSended = await Form.findOne({ userId });
    let isFormSended = false;

    if (formSended) {
        isFormSended = true;
    }

    res.json({ isFormSended });
});

router.delete('/:userId', async(req, res) => {
    const { userId } = req.params;
    const deletedForm = await Form.findByIdAndDelete(userId);
    if (!deletedForm) {
        return res.status(404).send('Form not found');
    }
    res.json({ message: 'Form deleted successfully' });
})


module.exports = router;
