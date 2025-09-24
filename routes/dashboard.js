const express = require('express');
const router = express.Router();
const db = require('../db/database');
const QRCode = require('qrcode');

// Auth middleware
router.use((req, res, next) => {
  if (!req.session.user) return res.redirect('/login');
  next();
});

// Organiser dashboard
router.get('/organiser', async (req, res) => {
  const filter = req.query.filter;
  let lessons;

  if (filter === 'published') {
    lessons = await db.getPublishedLessons();
  } else if (filter === 'drafts') {
    lessons = await db.getDraftLessons();
  } else {
    lessons = await db.getAllLessons();
  }

  const settings = await db.getSiteSettings();
  req.session.theme = settings.theme || 'dark';

  res.render('organiser_dashboard', {
    user: req.session.user,
    lessons,
    filter,
    settings,
    theme: req.session.theme
  });
});

// Create new event
router.get('/organiser/new', (req, res) => {
  res.render('organiser_new', {
    theme: req.session.theme || 'dark'
  });
});

router.post('/organiser/new', async (req, res) => {
  const {
    title, date, time, venue, publish,
    ticket_quantity_standard,
    ticket_quantity_student,
    ticket_quantity_senior,
    ticket_price_standard,
    ticket_price_student,
    ticket_price_senior
  } = req.body;

  const isPublished = publish === "1" ? 1 : 0;

  await db.createLessonWithTypes(
    title,
    date,
    time,
    venue,
    parseInt(ticket_quantity_standard),
    parseInt(ticket_quantity_student),
    parseInt(ticket_quantity_senior),
    parseFloat(ticket_price_standard),
    parseFloat(ticket_price_student),
    parseFloat(ticket_price_senior),
    isPublished
  );

  res.redirect('/dashboard/organiser');
});

// Edit event
router.get('/organiser/edit/:id', async (req, res) => {
  const lesson = await db.getLessonById(req.params.id);
  res.render('organiser_edit', {
    event: lesson,
    theme: req.session.theme || 'dark'
  });
});

router.post('/organiser/edit/:id', async (req, res) => {
  const {
    title, date, time, venue,
    ticket_quantity_standard,
    ticket_quantity_student,
    ticket_quantity_senior,
    ticket_price_standard,
    ticket_price_student,
    ticket_price_senior
  } = req.body;

  await db.updateLessonWithTypes(
    req.params.id,
    title,
    date,
    time,
    venue,
    parseInt(ticket_quantity_standard),
    parseInt(ticket_quantity_student),
    parseInt(ticket_quantity_senior),
    parseFloat(ticket_price_standard),
    parseFloat(ticket_price_student),
    parseFloat(ticket_price_senior)
  );

  res.redirect('/dashboard/organiser');
});

// Delete
router.post('/organiser/delete/:id', async (req, res) => {
  await db.deleteLesson(req.params.id);
  res.redirect('/dashboard/organiser');
});

// Publish draft
router.post('/organiser/publish/:id', async (req, res) => {
  await db.publishLesson(req.params.id);
  res.redirect('/dashboard/organiser');
});

// Bookings
router.get('/organiser/bookings', async (req, res) => {
  const bookings = await db.getAllBookings();
  const breakdown = await db.getTicketBreakdown();
  res.render('organiser_bookings', {
    bookings,
    breakdown,
    theme: req.session.theme || 'dark'
  });
});

// Site settings
router.get('/organiser/settings', async (req, res) => {
  const settings = await db.getSiteSettings();
  const theme = req.session.theme || 'dark';

  res.render('site_settings', {
    settings,
    theme,
    error: null
  });
});

router.post('/organiser/settings', async (req, res) => {
  const { name, description, theme } = req.body;

  if (!name || !description || !theme) {
    const settings = { name, description, theme };
    return res.render('site_settings', {
      settings,
      error: "All fields are required",
      theme: req.session.theme || 'dark'
    });
  }

  await db.updateSiteSettings(name, description, theme);
  req.session.theme = theme;
  res.redirect('/dashboard/organiser');
});

// Attendee dashboard
router.get('/attendee', async (req, res) => {
  const settings = await db.getSiteSettings();
  const lessons = await db.getPublishedLessons();
  const bookings = await db.getUserBookings(req.session.user.id);

  req.session.theme = settings.theme || 'dark';

  res.render('attendee_dashboard', {
    user: req.session.user,
    lessons,
    settings,
    bookingCount: bookings.length,
    theme: req.session.theme 
  });
});

// View event booking page (shared between attendee and organiser)
router.get('/attendee/book/:id', async (req, res) => {
  const lesson = await db.getLessonById(req.params.id);

  // optionally: only allow viewing if event is published
  if (!lesson || lesson.published !== 1) {
    return res.status(403).send("This event is not published.");
  }

  res.render('book_lesson', {
    lesson,
    theme: req.session.theme || 'dark'
  });
});

// Handle booking submission
router.post('/attendee/book/:id', async (req, res) => {
  const userId = req.session.user.id;
  const lessonId = req.params.id;

  const qtyStandard = parseInt(req.body.qtyStandard) || 0;
  const qtyStudent = parseInt(req.body.qtyStudent) || 0;
  const qtySenior = parseInt(req.body.qtySenior) || 0;

  const email = req.body.email || '';
  const paymentMethod = req.body.paymentMethod || 'paynow';
  const ticketNames = req.body.ticketNames || [];

  const totalQty = qtyStandard + qtyStudent + qtySenior;
  if (totalQty < 1) return res.redirect('/dashboard/attendee');

  try {
    await db.bookMultipleTickets(
      lessonId,
      userId,
      qtyStandard,
      qtyStudent,
      qtySenior,
      email,
      ticketNames,
      paymentMethod
    );

    const lesson = await db.getLessonById(lessonId);
    const qrText = `Booking for ${lesson.title} on ${lesson.date} at ${lesson.time}`;
    const qrCode = await QRCode.toDataURL(qrText);

    res.render('booking_confirmation', {
      lesson,
      email,
      ticketNames,
      totalQty,
      paymentMethod,
      qrCode,
      theme: req.session.theme || 'dark'
    });
  } catch (err) {
    console.error("Booking error:", err);
    res.status(500).send("Booking failed");
  }
});

// Attendee booking history
router.get('/attendee/history', async (req, res) => {
  const bookings = await db.getUserBookings(req.session.user.id);
  res.render('attendee_bookings', {
    bookings,
    theme: req.session.theme || 'dark'
  });
});

// Theme switcher
router.post('/theme', (req, res) => {
  req.session.theme = req.body.theme;
  res.redirect('back');
});

module.exports = router;
