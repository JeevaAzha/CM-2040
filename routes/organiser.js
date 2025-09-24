
const express = require("express");
const router = express.Router();
const db = require("../database/database");

// Middleware to check if organiser is logged in
function requireOrganiser(req, res, next) {
  if (!req.session.user || req.session.user.role !== "organiser") {
    return res.redirect("/login");
  }
  next();
}

// Organiser dashboard
router.get("/dashboard/organiser", requireOrganiser, (req, res) => {
  const organiserId = req.session.user.id;
  db.all("SELECT * FROM lessons WHERE organiser_id = ?", [organiserId], (err, lessons) => {
    if (err) return res.status(500).send("DB error");
    res.render("organiser_dashboard", { lessons });
  });
});

// New event form
router.get("/dashboard/organiser/new", requireOrganiser, (req, res) => {
  res.render("organiser_new");
});

// Create new event
router.post("/dashboard/organiser/new", requireOrganiser, (req, res) => {
  const { title, date, time, ticket_price, ticket_quantity } = req.body;
  const organiserId = req.session.user.id;
  db.run(
    "INSERT INTO lessons (title, date, time, ticket_price, ticket_quantity, organiser_id) VALUES (?, ?, ?, ?, ?, ?)",
    [title, date, time, ticket_price, ticket_quantity, organiserId],
    (err) => {
      if (err) return res.status(500).send("Insert error");
      res.redirect("/dashboard/organiser");
    }
  );
});

// Edit event form
router.get("/dashboard/organiser/edit/:id", requireOrganiser, (req, res) => {
  db.get("SELECT * FROM lessons WHERE id = ?", [req.params.id], (err, event) => {
    if (err || !event) return res.status(404).send("Not found");
    res.render("organiser_edit", { event });
  });
});

// Update event
router.post("/dashboard/organiser/edit/:id", requireOrganiser, (req, res) => {
  const { title, date, time, ticket_price, ticket_quantity } = req.body;
  db.run(
    "UPDATE lessons SET title = ?, date = ?, time = ?, ticket_price = ?, ticket_quantity = ? WHERE id = ?",
    [title, date, time, ticket_price, ticket_quantity, req.params.id],
    (err) => {
      if (err) return res.status(500).send("Update error");
      res.redirect("/dashboard/organiser");
    }
  );
});

// Delete event
router.post("/dashboard/organiser/delete/:id", requireOrganiser, (req, res) => {
  db.run("DELETE FROM lessons WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).send("Delete error");
    res.redirect("/dashboard/organiser");
  });
});

module.exports = router;
