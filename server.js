const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'your_super_secret_key'; // In production, use environment variables

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files from root directory

// Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
}

// Routes

// 1. Signup
app.post('/api/signup', async (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Please provide all required fields.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.run(`INSERT INTO users (name, email, password) VALUES (?, ?, ?)`, [name, email, hashedPassword], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'User with this email already exists.' });
                }
                return res.status(500).json({ error: 'Database error.' });
            }
            
            // Create token right after signup to auto-login
            const token = jwt.sign({ id: this.lastID, name: name, email: email }, SECRET_KEY);
            res.status(201).json({ message: 'User created successfully', token, userName: name });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// 2. Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Please provide email and password.' });
    }

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid email or password.' });

        const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, SECRET_KEY);
        res.json({ message: 'Logged in successfully', token, userName: user.name });
    });
});

// 3. Get Cart
app.get('/api/cart', authenticateToken, (req, res) => {
    db.all(`SELECT * FROM cart WHERE user_id = ?`, [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.json(rows);
    });
});

// 4. Update/Add to Cart
app.post('/api/cart', authenticateToken, (req, res) => {
    const { cart } = req.body; // Expecting the full cart array to replace or update

    if (!Array.isArray(cart)) {
        return res.status(400).json({ error: 'Invalid cart format.' });
    }

    // A simple way is to clear the user's cart and re-insert
    db.serialize(() => {
        db.run(`DELETE FROM cart WHERE user_id = ?`, [req.user.id], (err) => {
            if (err) return res.status(500).json({ error: 'Database error.' });

            if (cart.length === 0) {
                return res.json({ message: 'Cart cleared.' });
            }

            const stmt = db.prepare(`INSERT INTO cart (user_id, product_id, product_name, price, image, quantity) VALUES (?, ?, ?, ?, ?, ?)`);
            
            cart.forEach(item => {
                stmt.run(req.user.id, item.product_id || item.id, item.product_name || item.name, item.price, item.image, item.quantity || 1);
            });
            
            stmt.finalize((err) => {
                 if (err) return res.status(500).json({ error: 'Error saving cart.' });
                 res.json({ message: 'Cart updated successfully.' });
            });
        });
    });
});

// For any other route, send back home.html (SPA like behavior)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
