require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Bike = require('./models/Bike');

async function initializeDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Bike.deleteMany({});

        // Create admin user
        const adminUser = new User({
            name: 'Admin',
            email: 'admin@bikespoint.com',
            phone: '9876543210',
            password: 'admin123',
            isAdmin: true
        });
        await adminUser.save();
        console.log('Admin user created');

        // Create bikes with images from bike_images folder
        const bikes = [
            {
                name: 'BMW G310',
                brand: 'BMW',
                model: 'G310',
                pricePerDay: 1500,
                rating: 4.5,
                speed: '143 km/h',
                image: '/bike_images/BMW G310.avif',
                description: 'Premium adventure bike from BMW, perfect for long rides.'
            },
            {
                name: 'Bajaj Dominar',
                brand: 'Bajaj',
                model: 'Dominar 400',
                pricePerDay: 1200,
                rating: 4.2,
                speed: '148 km/h',
                image: '/bike_images/Bajaj Dominar.avif',
                description: 'Powerful cruiser bike with excellent performance.'
            },
            {
                name: 'Harley-Davidson',
                brand: 'Harley-Davidson',
                model: 'Street 750',
                pricePerDay: 2500,
                rating: 4.8,
                speed: '174 km/h',
                image: '/bike_images/Harley-Davidson.avif',
                description: 'Classic American cruiser with iconic design.'
            },
            {
                name: 'Honda SP 125',
                brand: 'Honda',
                model: 'SP 125',
                pricePerDay: 800,
                rating: 4.0,
                speed: '99 km/h',
                image: '/bike_images/Honda SP 125.avif',
                description: 'Fuel efficient commuter bike with modern features.'
            },
            {
                name: 'KTM RC',
                brand: 'KTM',
                model: 'RC 390',
                pricePerDay: 1800,
                rating: 4.6,
                speed: '179 km/h',
                image: '/bike_images/KTM RC.avif',
                description: 'Sport bike with track-inspired performance.'
            },
            {
                name: 'Royal Enfield',
                brand: 'Royal Enfield',
                model: 'Classic 350',
                pricePerDay: 1300,
                rating: 4.4,
                speed: '130 km/h',
                image: '/bike_images/Royal enfield.avif',
                description: 'Classic retro bike with timeless design.'
            },
            {
                name: 'Yamaha MT15',
                brand: 'Yamaha',
                model: 'MT-15',
                pricePerDay: 1400,
                rating: 4.3,
                speed: '136 km/h',
                image: '/bike_images/YAMAHA MT15.webp',
                description: 'Aggressive street fighter with dynamic performance.'
            },
            {
                name: 'TVS Apache',
                brand: 'TVS',
                model: 'Apache RTR 160',
                pricePerDay: 900,
                rating: 4.1,
                speed: '118 km/h',
                image: '/bike_images/TVS aPACHE.avif',
                description: 'Sporty commuter bike with racing DNA.'
            },
            {
                name: 'Jawa 42 Bobber',
                brand: 'Jawa',
                model: '42 Bobber',
                pricePerDay: 1600,
                rating: 4.5,
                speed: '132 km/h',
                image: '/bike_images/jawa 42 bobber.avif',
                description: 'Modern classic with bobber styling.'
            },
            {
                name: 'Yamaha FZ',
                brand: 'Yamaha',
                model: 'FZ-S FI',
                pricePerDay: 1000,
                rating: 4.0,
                speed: '115 km/h',
                image: '/bike_images/yamaha FZ.avif',
                description: 'Street bike with muscular design and smooth performance.'
            }
        ];

        await Bike.insertMany(bikes);
        console.log('Bikes data inserted successfully');

        console.log('Database initialized successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Database initialization error:', error);
        process.exit(1);
    }
}

initializeDatabase();
