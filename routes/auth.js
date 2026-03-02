const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register Page
router.get('/register', (req, res) => {
    res.render('auth/register', { error: null });
});

// Register User
router.post('/register', async (req, res) => {
    try {
        console.log('=== REGISTRATION DEBUG ===');
        console.log('Request body:', req.body);
        
        const { name, email, phone, password, confirmPassword } = req.body;

        console.log('Form data:', { name, email, phone, hasPassword: !!password, hasConfirmPassword: !!confirmPassword });

        if (password !== confirmPassword) {
            console.log('Password mismatch error');
            return res.render('auth/register', { error: 'Passwords do not match' });
        }

        console.log('Checking for existing user with email:', email);
        const existingUser = await User.findOne({ email });
        console.log('Existing user found:', existingUser);
        
        if (existingUser) {
            console.log('Email already registered error');
            return res.render('auth/register', { error: 'Email already registered' });
        }

        console.log('Creating new user...');
        const user = new User({ name, email, phone, password });
        console.log('User object before save:', user);
        
        await user.save();
        console.log('User saved successfully:', user);

        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin
        };
        
        console.log('Session created:', req.session.user);
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Registration error:', error);
        res.render('auth/register', { error: 'Registration failed. Please try again.' });
    }
});

// User Login Page
router.get('/login', (req, res) => {
    res.render('auth/login', { error: null });
});

// User Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email, isAdmin: false });
        if (!user) {
            return res.render('auth/login', { error: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.render('auth/login', { error: 'Invalid email or password' });
        }

        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin
        };

        res.redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error);
        res.render('auth/login', { error: 'Login failed. Please try again.' });
    }
});

// Admin Login Page
router.get('/admin-login', (req, res) => {
    res.render('auth/admin-login', { error: null });
});

// Admin Login
router.post('/admin-login', async (req, res) => {
    try {
        const { email, password, adminCode } = req.body;

        if (adminCode !== 'ADMIN123') {
            return res.render('auth/admin-login', { error: 'Invalid admin code' });
        }

        const user = await User.findOne({ email, isAdmin: true });
        if (!user) {
            return res.render('auth/admin-login', { error: 'Invalid admin credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.render('auth/admin-login', { error: 'Invalid admin credentials' });
        }

        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin
        };

        res.redirect('/admin/dashboard');
    } catch (error) {
        console.error('Admin login error:', error);
        res.render('auth/admin-login', { error: 'Admin login failed. Please try again.' });
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/');
    });
});

// Admin Registration
router.post('/admin-register', async (req, res) => {
    try {
        const { name, email, phone, password, confirmPassword, adminCode } = req.body;

        if (adminCode !== 'ADMIN123') {
            return res.render('auth/register', { 
                error: 'Invalid admin code. Please contact system administrator.' 
            });
        }

        if (password !== confirmPassword) {
            return res.render('auth/register', { 
                error: 'Passwords do not match' 
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render('auth/register', { 
                error: 'Email already registered' 
            });
        }

        const user = new User({ 
            name, 
            email, 
            phone, 
            password, 
            isAdmin: true 
        });
        await user.save();

        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin
        };

        res.redirect('/admin/dashboard');
    } catch (error) {
        console.error('Admin registration error:', error);
        res.render('auth/register', { 
            error: 'Admin registration failed. Please try again.' 
        });
    }
});

module.exports = router;
