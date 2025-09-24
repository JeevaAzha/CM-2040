const express = require('express');
const session = require('express-session');
const path = require('path');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const db = require('./db/database'); // ✅ Needed to fetch site settings

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(session({
  secret: 'secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 86400000 }
}));

// ✅ Theme middleware based on site settings
app.use(async (req, res, next) => {
  try {
    const settings = await db.getSiteSettings();
    res.locals.theme = settings.theme || 'dark';
  } catch (err) {
    res.locals.theme = 'dark';
  }
  next();
});

// ✅ Home page with site settings
app.get('/', async (req, res) => {
  const settings = await db.getSiteSettings();
  res.render('home', { settings });
});

// Routes
app.use('/', authRoutes);
app.use('/dashboard', dashboardRoutes);

// Optional: legacy session theme override
app.post('/theme', (req, res) => {
  req.session.theme = req.body.theme;
  res.redirect('back');
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
