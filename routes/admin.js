const express = require('express');
const router = express.Router();
const Bike = require('../models/Bike');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Middleware to check if user is admin
function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.isAdmin) {
        next();
    } else {
        res.redirect('/auth/admin-login');
    }
}

// Admin Dashboard
router.get('/dashboard', isAdmin, async (req, res) => {
    try {
        const totalBikes = await Bike.countDocuments();
        const totalBookings = await Booking.countDocuments();
        const totalUsers = await User.countDocuments({ isAdmin: false });
        const recentBookings = await Booking.find()
            .populate('bike')
            .populate('user')
            .sort({ createdAt: -1 })
            .limit(5);

        res.render('admin/dashboard', { 
            user: req.session.user,
            stats: { totalBikes, totalBookings, totalUsers },
            recentBookings
        });
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        res.render('admin/dashboard', { 
            user: req.session.user,
            stats: { totalBikes: 0, totalBookings: 0, totalUsers: 0 },
            recentBookings: []
        });
    }
});

// Manage Bikes
router.get('/bikes', isAdmin, async (req, res) => {
    try {
        const bikes = await Bike.find().sort({ createdAt: -1 });
        res.render('admin/bikes', { bikes, user: req.session.user });
    } catch (error) {
        console.error('Error fetching bikes:', error);
        res.render('admin/bikes', { bikes: [], user: req.session.user });
    }
});

// Add Bike Form
router.get('/bikes/add', isAdmin, (req, res) => {
    res.render('admin/add-bike', { user: req.session.user, error: null });
});

// Add Bike
router.post('/bikes/add', isAdmin, async (req, res) => {
    try {
        const { name, brand, model, pricePerDay, rating, speed, description, image } = req.body;
        
        const bike = new Bike({
            name,
            brand,
            model,
            pricePerDay,
            rating,
            speed,
            description,
            image
        });

        await bike.save();
        res.redirect('/admin/bikes');
    } catch (error) {
        console.error('Error adding bike:', error);
        res.render('admin/add-bike', { 
            user: req.session.user, 
            error: 'Failed to add bike. Please try again.' 
        });
    }
});

// Edit Bike Form
router.get('/bikes/edit/:id', isAdmin, async (req, res) => {
    try {
        const bike = await Bike.findById(req.params.id);
        if (!bike) {
            return res.redirect('/admin/bikes');
        }
        res.render('admin/edit-bike', { bike, user: req.session.user, error: null });
    } catch (error) {
        console.error('Error loading bike for edit:', error);
        res.redirect('/admin/bikes');
    }
});

// Update Bike
router.post('/bikes/edit/:id', isAdmin, async (req, res) => {
    try {
        const { name, brand, model, pricePerDay, rating, speed, description, image, available } = req.body;
        
        await Bike.findByIdAndUpdate(req.params.id, {
            name,
            brand,
            model,
            pricePerDay,
            rating,
            speed,
            description,
            image,
            available: available === 'on'
        });

        res.redirect('/admin/bikes');
    } catch (error) {
        console.error('Error updating bike:', error);
        const bike = await Bike.findById(req.params.id);
        res.render('admin/edit-bike', { 
            bike, 
            user: req.session.user, 
            error: 'Failed to update bike. Please try again.' 
        });
    }
});

// Delete Bike
router.post('/bikes/delete/:id', isAdmin, async (req, res) => {
    try {
        await Bike.findByIdAndDelete(req.params.id);
        res.redirect('/admin/bikes');
    } catch (error) {
        console.error('Error deleting bike:', error);
        res.redirect('/admin/bikes');
    }
});

// Manage Bookings
router.get('/bookings', isAdmin, async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('bike')
            .populate('user')
            .sort({ createdAt: -1 });
        res.render('admin/bookings', { bookings, user: req.session.user });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.render('admin/bookings', { bookings: [], user: req.session.user });
    }
});

// Update Booking Status
router.post('/bookings/update/:id', isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        await Booking.findByIdAndUpdate(req.params.id, { status });
        res.redirect('/admin/bookings');
    } catch (error) {
        console.error('Error updating booking:', error);
        res.redirect('/admin/bookings');
    }
});

// Manage Users
router.get('/users', isAdmin, async (req, res) => {
    try {
        const users = await User.find({ isAdmin: false }).sort({ createdAt: -1 });
        res.render('admin/users', { users, user: req.session.user });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.render('admin/users', { users: [], user: req.session.user });
    }
});

// Edit Bike Form
router.get('/bikes/edit/:id', isAdmin, async (req, res) => {
    try {
        const bike = await Bike.findById(req.params.id);
        if (!bike) {
            return res.redirect('/admin/bikes');
        }
        res.render('admin/edit-bike', { bike, user: req.session.user, error: null });
    } catch (error) {
        console.error('Error loading bike for edit:', error);
        res.redirect('/admin/bikes');
    }
});

// Update Bike
router.post('/bikes/edit/:id', isAdmin, async (req, res) => {
    try {
        const { name, brand, model, pricePerDay, rating, speed, description, image, available } = req.body;
        
        await Bike.findByIdAndUpdate(req.params.id, {
            name,
            brand,
            model,
            pricePerDay,
            rating,
            speed,
            description,
            image,
            available: available === 'on'
        });

        res.redirect('/admin/bikes');
    } catch (error) {
        console.error('Error updating bike:', error);
        res.redirect('/admin/bikes');
    }
});

module.exports = router;
