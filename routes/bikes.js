const express = require('express');
const router = express.Router();
const Bike = require('../models/Bike');

// Get all bikes
router.get('/', async (req, res) => {
    try {
        const bikes = await Bike.find({ available: true });
        res.render('bikes/catalog', { bikes, user: req.session.user });
    } catch (error) {
        console.error('Error fetching bikes:', error);
        res.render('bikes/catalog', { bikes: [], user: req.session.user });
    }
});

// Get bike details
router.get('/:id', async (req, res) => {
    try {
        const bike = await Bike.findById(req.params.id);
        if (!bike) {
            return res.redirect('/bikes');
        }
        res.render('bikes/details', { bike, user: req.session.user });
    } catch (error) {
        console.error('Error fetching bike details:', error);
        res.redirect('/bikes');
    }
});

module.exports = router;
