const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
    name: { type: String, required: true },
    nip: { type: String, required: true },
    regon: { type: String, required: true },
    phone: { type: String, required: true },
    adress: { type: String, required: true },
    userId: { type: String, required: true },
});

const Company = mongoose.model('Company', companySchema);

router.get('/', async (req, res) => {
    const companyData = await Company.find();
    res.json({ 'company-data': companyData });
});

router.post('/add', async (req, res) => {
    const { name, nip, regon, phone, adress, userId } = req.body;
    const existingCompany = await Company.findOne({ nip });
    const existringUser = await Company.findOne({ userId });
    
    if (!existingCompany && !existringUser) {
        const newCompany = new Company({ name, nip, regon, phone, adress, userId});
        await newCompany.save();
        res.status(201).json(newCompany);
    }

})

router.get('/:userId', async (req, res) => {
    const { userId } = req.params;
    const userCompany = await Company.findOne({ userId });
    let hasCompany = false;

    if (userCompany) {
        hasCompany = true;
    }

    res.json({ hasCompany, userCompany });
});

module.exports = router;
