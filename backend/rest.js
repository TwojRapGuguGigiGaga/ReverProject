const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const userRoutes = require('./routes/user');
const formRoutes = require('./routes/form');
const companyRoutes = require('./routes/companies');
const placeRoutes = require('./routes/places');
const bookingRoutes = require('./routes/bookings');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://localhost:27017/user-data')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Failed to connect to MongoDB', err));


app.use('/uploads', express.static('uploads'));
app.use('/user-data', userRoutes);
app.use('/form-data', formRoutes);
app.use('/company-data', companyRoutes);
app.use('/place-data', placeRoutes);
app.use('/booking-data', bookingRoutes);

module.exports = app;
