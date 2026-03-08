const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const User = require('./models/User');
const Bike = require('./models/Bike');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/bike_images', express.static(path.join(__dirname, 'bike_images')));
app.set('view engine', 'ejs');

// Session Configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Database Connection with initialization check
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(async () => {
    console.log('=== MONGODB CONNECTION ===');
    console.log('Connected to MongoDB successfully');
    console.log('Database URI:', process.env.MONGODB_URI);
    console.log('MongoDB version:', mongoose.version);
    
    // Check if database has data, if not initialize
    try {
        const userCount = await User.countDocuments();
        const bikeCount = await Bike.countDocuments();
        console.log('Existing users:', userCount);
        console.log('Existing bikes:', bikeCount);
        
        if (userCount === 0 || bikeCount === 0) {
            console.log('Database appears empty. Initializing data...');
            // You can run node init-db.js manually if needed
        }
    } catch (err) {
        console.error('Error checking database contents:', err);
    }
})
.catch(err => {
    console.error('=== MONGODB CONNECTION ERROR ===');
    console.error('MongoDB connection error:', err);
    console.error('Error details:', err.message);
    console.error('Full error object:', err);
    
    // Continue running server even if DB fails
    console.log('Starting server despite DB connection issues...');
});

// Routes
const authRoutes = require('./routes/auth');
const bikeRoutes = require('./routes/bikes');
const bookingRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');

app.use('/auth', authRoutes);
app.use('/bikes', bikeRoutes);
app.use('/bookings', bookingRoutes);
app.use('/admin', adminRoutes);

// Home Route
app.get('/', (req, res) => {
    res.render('home', { user: req.session.user });
});

// Protected Routes Middleware
function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/auth/login');
    }
}

function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.isAdmin) {
        next();
    } else {
        res.redirect('/auth/admin-login');
    }
}

// User Dashboard
app.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('user/dashboard', { user: req.session.user });
});

// Admin Dashboard
app.get('/admin/dashboard', isAdmin, (req, res) => {
    res.render('admin/dashboard', { user: req.session.user });
});

// Check MongoDB connection status periodically
setInterval(() => {
    const state = mongoose.connection.readyState;
    const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };
    console.log('MongoDB Status:', states[state]);
}, 30000); // Check every 30 seconds

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('MongoDB Status:', mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected');
});
