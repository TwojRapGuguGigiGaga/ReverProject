const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    email: { type: String, required: true },
    name: { type: String, required: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    isCompanyOwner: { type: Boolean, default: false }
});

const User = mongoose.model('User', userSchema);

router.get('/', async (req, res) => {
    const userData = await User.find();
    res.json({ 'user-data': userData });
});

router.post('/sign-up', async (req, res) => {
    const { email, name, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ email, name, password: hashedPassword, isAdmin: false, isCompanyOwner: false });
        await newUser.save();
        res.json({ 'userCreated': true });
    } else {
        res.json({ 'userCreated': false });
    }
})

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
        const token = jwt.sign({ userId: user._id, email: user.email, name: user.name, isAdmin: user.isAdmin, isCompanyOwner: user.isCompanyOwner }, 'your_jwt_secret', { expiresIn: '1h' });  
        res.json({ token, correct: true });
    } else {
        res.json({ token: '', correct: false });
    }
})

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedUser) {
        return res.status(404).send('User not found');
    }
    res.json(updatedUser);
})

// router.get('/', async (req, res) => {
//     const quizData = await Quiz.find();
//     res.json({ 'quiz-data': quizData });
// });

// router.post('/', async (req, res) => {
//     const newQuiz = new Quiz(req.body);
//     await newQuiz.save();
//     res.status(201).json(newQuiz);
// });

// router.delete('/:id', async (req, res) => {
//     const { id } = req.params;
//     const deletedQuiz = await Quiz.findByIdAndDelete(id);
//     if (!deletedQuiz) {
//         return res.status(404).send('Quiz not found');
//     }
//     res.json({ message: 'Quiz deleted successfully' });
// });

// router.put('/:id', async (req, res) => {
//     const { id } = req.params;
//     const updatedQuiz = await Quiz.findByIdAndUpdate(id, req.body, { new: true });
//     if (!updatedQuiz) {
//         return res.status(404).send('Quiz not found');
//     }
//     res.json(updatedQuiz);
// });

module.exports = router;
