const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Login page
router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// Handle login POST
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await db.getUser(email, password);
    if (!user) {
        return res.render('login', { error: 'Invalid email or password' });
    }
    req.session.user = user;
    if (user.role === 'organiser') {
        res.redirect('/dashboard/organiser');
    } else {
        res.redirect('/dashboard/attendee');
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});


// Signup page
router.get('/signup', (req, res) => {
    res.render('signup', { error: null });
});

router.post('/signup', async (req, res) => {
    const { name, email, password, role } = req.body;
    const exists = await db.getUser(email, password);
    if (exists) return res.render('signup', { error: 'User already exists.' });
    await db.createUser(name, email, password, role);
    res.redirect('/login');
});

// ✅ Export the router at the very end
module.exports = router;
