const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + file.originalname);
    }
});

const upload = multer({
    storage: storage,
});

const placeSchema = new mongoose.Schema({
    userId: String,
    name: String,
    location: String,
    description: String,
    mainImages: [String],
    workers: [
        {
            name: String,
            schedule: [
                {
                    dayOfMonth: String,
                    month: String,
                    year: String,
                    startTime: String,
                    endTime: String
                }
            ]
        }
    ],
    openHours: [
        {
            schedule: [
                {
                    dayOfWeek: Boolean,
                    startTime: String,
                    endTime: String,
                }

            ]
        }
    ],
    services: [
        {
            name: String,
            description: String,
            length: String,
            price: Number,
            imagesLinks: [String],
        }
    ],
    socialMedia: [
        {
            name: String,
            selected: Boolean,
            link: String,
        }
    ],
    portfolioImages: [String],
    timeGapInMinutes: Number,
});

const Place = mongoose.model('Place', placeSchema);

router.get('/', async (req, res) => {
    const placeData = await Place.find();
    res.json({ 'placesData': placeData });
});

router.get('/user-id/:userId', async (req, res) => {
    const { userId } = req.params;
    const userPlaces = await Place.find({ userId: userId });
    res.json({ userPlaces });
})

router.get('/place-id/:placeId', async (req, res) => {
    try {
        const { placeId } = req.params;
        const place = await Place.findById(placeId);
        res.json({ success: !!place, place: place });
    } catch (error) {
        res.json({ success: false });
    }
})

router.post('/', upload.fields([
    { name: 'mainImages' },
    { name: 'portfolioImages' },
]), async (req, res) => {
    try {
        const parseJsonField = (field, fallback) => {
            if (!req.body[field]) return fallback;
            if (typeof req.body[field] === 'object') return req.body[field];
            return JSON.parse(req.body[field]);
        };

        const workers = parseJsonField('workers', [])
            .map(worker => ({ name: String(worker.name || '').trim(), schedule: [] }))
            .filter(worker => worker.name);
        const openHours = parseJsonField('openHours', []);
        const services = parseJsonField('services', []).map(service => ({
            name: String(service.name || '').trim(),
            description: String(service.description || '').trim(),
            length: String(service.length || '30'),
            price: Number(service.price || 0),
            imagesLinks: []
        })).filter(service => service.name);
        const socialMedia = parseJsonField('socialMedia', []);

        if (!String(req.body.name || '').trim()) {
            return res.status(400).json({ success: false, message: 'Nazwa obiektu jest wymagana.' });
        }
        if (!String(req.body.location || '').trim()) {
            return res.status(400).json({ success: false, message: 'Lokalizacja obiektu jest wymagana.' });
        }
        if (!workers.length) {
            return res.status(400).json({ success: false, message: 'Dodaj co najmniej jednego pracownika.' });
        }
        if (!services.length) {
            return res.status(400).json({ success: false, message: 'Dodaj co najmniej jedną usługę.' });
        }

        const mainFiles = req.files?.mainImages || [];
        const portfolioFiles = req.files?.portfolioImages || [];
        const mainImagesLinks = mainFiles.map(file => `/uploads/${file.filename}`);
        const portfolioImagesLinks = portfolioFiles.map(file => `/uploads/${file.filename}`);

        const newPlace = new Place({
            userId: req.body.userId,
            name: String(req.body.name).trim(),
            location: String(req.body.location).trim(),
            description: String(req.body.description || '').trim(),
            mainImages: mainImagesLinks,
            workers,
            openHours,
            services,
            socialMedia,
            portfolioImages: portfolioImagesLinks,
            timeGapInMinutes: 15,
        });

        const savedPlace = await newPlace.save();
        const servicesIds = savedPlace.services.map(service => service._id.toString());
        res.status(201).json({ success: true, placeId: savedPlace._id.toString(), servicesIds });
    } catch (error) {
        console.error('Place creation failed:', error);
        res.status(400).json({ success: false, message: 'Nie udało się utworzyć obiektu. Sprawdź wprowadzone dane.' });
    }
});

router.put('/schedule', async (req, res) => {
    try {
        if (!Array.isArray(req.body) || req.body.length === 0) {
            return res.status(400).json({ success: false, message: 'Brak danych grafiku.' });
        }

        for (const workerSchedule of req.body) {
            const place = await Place.findById(workerSchedule.placeId);
            if (!place) continue;

            const worker = place.workers.find(worker => worker._id.toString() === workerSchedule.workerId);
            if (!worker) continue;
            if (!workerSchedule.startTime || !workerSchedule.endTime) {
                return res.status(400).json({ success: false, message: 'Podaj godzinę rozpoczęcia i zakończenia dla każdego pracownika.' });
            }

            const exist = worker.schedule.findIndex(schedule =>
                schedule.dayOfMonth === workerSchedule.dayOfMonth &&
                schedule.month === workerSchedule.month &&
                schedule.year === workerSchedule.year
            );

            const normalizedSchedule = {
                dayOfMonth: String(workerSchedule.dayOfMonth),
                month: String(workerSchedule.month),
                year: String(workerSchedule.year),
                startTime: String(workerSchedule.startTime),
                endTime: String(workerSchedule.endTime)
            };

            if (exist !== -1) worker.schedule[exist] = normalizedSchedule;
            else worker.schedule.push(normalizedSchedule);

            await place.save();
        }

        res.json({ success: true, message: 'Grafik został zapisany.' });
    } catch (error) {
        console.error('Schedule update failed:', error);
        res.status(400).json({ success: false, message: 'Nie udało się zapisać grafiku.' });
    }
});

router.put('/serviceImages/:objectId/:serviceId', upload.array('serviceImages'), async (req, res) => {
    try {
        const { objectId, serviceId } = req.params;
        const imagesLinks = (req.files || []).map(file => `/uploads/${file.filename}`);
        const place = await Place.findById(objectId);
        if (!place) return res.status(404).json({ success: false, message: 'Obiekt nie istnieje.' });

        const service = place.services.find(service => service._id.toString() === serviceId);
        if (!service) return res.status(404).json({ success: false, message: 'Usługa nie istnieje.' });

        service.imagesLinks.push(...imagesLinks);
        await place.save();
        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Nie udało się zapisać zdjęć usługi.' });
    }
})


module.exports = router;
