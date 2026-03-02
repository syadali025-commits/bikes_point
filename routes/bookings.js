const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Bike = require('../models/Bike');

// Middleware to check if user is authenticated
function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/auth/login');
    }
}

// New booking form
router.get('/new/:bikeId', isAuthenticated, async (req, res) => {
    try {
        const bike = await Bike.findById(req.params.bikeId);
        if (!bike) {
            return res.redirect('/bikes');
        }
        res.render('bookings/new', { bike, user: req.session.user, error: null });
    } catch (error) {
        console.error('Error loading booking form:', error);
        res.redirect('/bikes');
    }
});

// Create booking
router.post('/new/:bikeId', isAuthenticated, async (req, res) => {
    try {
        const { startDate, endDate } = req.body;
        const bikeId = req.params.bikeId;
        
        const bike = await Bike.findById(bikeId);
        if (!bike) {
            return res.redirect('/bikes');
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (end <= start) {
            return res.render('bookings/new', { 
                bike, 
                user: req.session.user, 
                error: 'End date must be after start date' 
            });
        }

        // Calculate days and total price
        const timeDiff = end - start;
        const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        const totalPrice = days * bike.pricePerDay;
        
        console.log('=== BACKEND CALCULATION DEBUG ===');
        console.log('Start Date (raw):', startDate);
        console.log('End Date (raw):', endDate);
        console.log('Time Diff (ms):', timeDiff);
        console.log('Time Diff (days):', timeDiff / (1000 * 60 * 60 * 24));
        console.log('Calculated Days:', days);
        console.log('Bike Price Per Day:', bike.pricePerDay);
        console.log('Total Price:', totalPrice);

        // Check for overlapping bookings
        const overlappingBooking = await Booking.findOne({
            bike: bikeId,
            status: { $ne: 'cancelled' },
            $or: [
                { startDate: { $lte: end }, endDate: { $gte: start } }
            ]
        });

        if (overlappingBooking) {
            return res.render('bookings/new', { 
                bike, 
                user: req.session.user, 
                error: 'Bike is already booked for these dates' 
            });
        }

        const booking = new Booking({
            user: req.session.user.id,
            bike: bikeId,
            startDate: start,
            endDate: end,
            totalPrice
        });

        await booking.save();

        res.redirect(`/bookings/payment/${booking._id}`);
    } catch (error) {
        console.error('Error creating booking:', error);
        res.redirect('/bikes');
    }
});

// Payment page
router.get('/payment/:bookingId', isAuthenticated, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.bookingId).populate('bike');
        if (!booking || booking.user.toString() !== req.session.user.id) {
            return res.redirect('/dashboard');
        }
        res.render('bookings/payment', { booking, user: req.session.user });
    } catch (error) {
        console.error('Error loading payment page:', error);
        res.redirect('/dashboard');
    }
});

// Process payment
router.post('/payment/:bookingId', isAuthenticated, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.bookingId);
        if (!booking || booking.user.toString() !== req.session.user.id) {
            return res.redirect('/dashboard');
        }

        booking.paymentStatus = 'paid';
        booking.status = 'confirmed';
        booking.paymentId = 'PAY' + Date.now();
        
        await booking.save();

        res.redirect('/bookings/success/' + booking._id);
    } catch (error) {
        console.error('Error processing payment:', error);
        res.redirect('/dashboard');
    }
});

// Booking success
router.get('/success/:bookingId', isAuthenticated, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.bookingId).populate('bike');
        if (!booking || booking.user.toString() !== req.session.user.id) {
            return res.redirect('/dashboard');
        }
        res.render('bookings/success', { booking, user: req.session.user });
    } catch (error) {
        console.error('Error loading success page:', error);
        res.redirect('/dashboard');
    }
});

// User bookings
router.get('/my-bookings', isAuthenticated, async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.session.user.id })
            .populate('bike')
            .sort({ createdAt: -1 });
        res.render('bookings/my-bookings', { bookings, user: req.session.user });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.render('bookings/my-bookings', { bookings: [], user: req.session.user });
    }
});

// Cancel booking
router.post('/cancel/:bookingId', isAuthenticated, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.bookingId);
        if (!booking || booking.user.toString() !== req.session.user.id) {
            return res.redirect('/bookings/my-bookings');
        }

        booking.status = 'cancelled';
        await booking.save();

        res.redirect('/bookings/my-bookings');
    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.redirect('/bookings/my-bookings');
    }
});

module.exports = router;
