const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    placeId: { type: String, required: true },
    workerId: { type: String, required: true },
    workerName: { type: String, required: true },
    serviceId: { type: String, required: true },
    serviceName: { type: String, required: true },
    startTime: { type: String, required: true },
    length: { type: String, required: true },
    status: { type: String, default: 'pending' },
    date: { type: String, required: true }
});

const Booking = mongoose.model('Booking', bookingSchema);

router.get('/', async (req, res) => {
    const bookingData = await Booking.find();
    res.json({ 'bookingData': bookingData });
});

router.get('/user-id/:id', async (req, res) => {
    const { id } = req.params;
    const bookingData = await Booking.find({ userId: id });
    res.json({ 'bookingData': bookingData });
})

router.get('/place-id/:id', async (req, res) => {
    const { id } = req.params;
    const bookingData = await Booking.find({ placeId: id });
    res.json({ 'bookingData': bookingData });
})

router.get('/service-id/:id', async (req, res) => {
    const { id } = req.params;
    const bookingData = await Booking.find({ serviceId: id });
    res.json({ 'bookingData': bookingData });
})

router.post('/', async (req, res) => {
    try {
        const { userId, placeId, workerId, workerName, serviceId, serviceName, startTime, length, date } = req.body;
        if (!userId || !placeId || !serviceId || !startTime || !length || !date) {
            return res.status(400).json({ success: false, message: 'Uzupełnij wszystkie dane rezerwacji.' });
        }

        const duration = Number(length);
        const Place = mongoose.models.Place;
        if (!Place) return res.status(500).json({ success: false, message: 'Model obiektu jest niedostępny.' });

        const place = await Place.findById(placeId);
        if (!place) return res.status(404).json({ success: false, message: 'Obiekt nie został znaleziony.' });

        const service = place.services.find(item => item._id.toString() === String(serviceId));
        if (!service) return res.status(404).json({ success: false, message: 'Usługa nie została znaleziona.' });

        const dateParts = String(date).split('-');
        const day = dateParts[2];
        const month = String(Number(dateParts[1]));
        const year = dateParts[0];
        const startMinutes = timeToMinutes(startTime);
        const endMinutes = startMinutes + duration;

        let availableWorkers = [];
        if (workerId && workerId !== 'randomWorker') {
            const worker = place.workers.find(item => item._id.toString() === String(workerId));
            if (!worker) return res.status(400).json({ success: false, message: 'Wybrano nieistniejącego pracownika.' });
            availableWorkers = [worker];
        } else {
            availableWorkers = place.workers;
        }

        let matchingWorker = null;
        for (const worker of availableWorkers) {
            const schedule = (worker.schedule || []).find(item =>
                item.dayOfMonth === day && item.month === month && item.year === year
            );
            if (!schedule) continue;

            if (startMinutes < timeToMinutes(schedule.startTime) || endMinutes > timeToMinutes(schedule.endTime)) continue;

            const existingBookings = await Booking.find({
                placeId,
                date,
                status: { $in: ['pending', 'accepted'] }
            });

            const workerBookings = existingBookings.filter(book =>
                book.workerId === 'randomWorker' || book.workerId === worker._id.toString()
            );
            const hasCollision = workerBookings.some(book => intervalsOverlap(startTime, duration, book.startTime, book.length));
            if (!hasCollision) {
                matchingWorker = worker;
                break;
            }
        }

        if (!matchingWorker) {
            return res.status(409).json({ success: false, message: 'Wybrany termin koliduje z inną wizytą lub godzinami pracy pracownika.' });
        }

        const finalWorkerId = matchingWorker._id.toString();
        const finalWorkerName = matchingWorker.name;

        const newBooking = new Booking({
            userId,
            placeId,
            workerId: finalWorkerId,
            workerName: finalWorkerName,
            serviceId,
            serviceName: serviceName || service.name,
            startTime,
            length: String(duration),
            date
        });
        await newBooking.save();
        res.status(201).json({ success: true, booking: newBooking });
    } catch (error) {
        console.error('Booking creation failed:', error);
        res.status(400).json({ success: false, message: 'Nie udało się utworzyć rezerwacji.' });
    }
});

router.put('/update/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const existing = await Booking.findById(id);
        if (!existing) return res.status(404).json({ success: false, message: 'Rezerwacja nie istnieje.' });

        const updatedData = { ...existing.toObject(), ...req.body };

        if (updatedData.status === 'accepted' && updatedData.workerId !== 'randomWorker') {
            const Place = mongoose.models.Place;
            const place = Place ? await Place.findById(updatedData.placeId) : null;
            const worker = place?.workers.find(item => item._id.toString() === String(updatedData.workerId));

            if (!worker) return res.status(400).json({ success: false, message: 'Wybierz prawidłowego pracownika.' });

            const dateParts = String(updatedData.date).split('-');
            const schedule = (worker.schedule || []).find(item =>
                item.dayOfMonth === dateParts[2] &&
                item.month === String(Number(dateParts[1])) &&
                item.year === dateParts[0]
            );

            if (!schedule) return res.status(400).json({ success: false, message: 'Pracownik nie ma grafiku w tym dniu.' });

            const start = timeToMinutes(updatedData.startTime);
            const end = start + Number(updatedData.length);
            if (start < timeToMinutes(schedule.startTime) || end > timeToMinutes(schedule.endTime)) {
                return res.status(409).json({ success: false, message: 'Wizyta wykracza poza godziny pracy pracownika.' });
            }

            const collisions = await Booking.find({
                _id: { $ne: id },
                placeId: updatedData.placeId,
                workerId: updatedData.workerId,
                date: updatedData.date,
                status: { $in: ['pending', 'accepted'] }
            });

            if (collisions.some(book => intervalsOverlap(updatedData.startTime, updatedData.length, book.startTime, book.length))) {
                return res.status(409).json({ success: false, message: 'Termin koliduje z inną wizytą.' });
            }
        }

        const updatedBook = await Booking.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        res.json({ success: true, booking: updatedBook });
    } catch (error) {
        console.error('Booking update failed:', error);
        res.status(400).json({ success: false, message: 'Nie udało się zaktualizować rezerwacji.' });
    }
});

const timeToMinutes = (time) => {
    const [hours, minutes] = String(time).split(':').map(Number);
    return (hours * 60) + (minutes || 0);
};

const intervalsOverlap = (startA, lengthA, startB, lengthB) => {
    const aStart = timeToMinutes(startA);
    const aEnd = aStart + Number(lengthA);
    const bStart = timeToMinutes(startB);
    const bEnd = bStart + Number(lengthB);
    return aStart < bEnd && bStart < aEnd;
};

module.exports = router;
