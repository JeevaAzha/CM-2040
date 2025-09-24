const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./db/app.db');

module.exports = {
  getUser: (email, password) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  getAllLessons: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM lessons ORDER BY date ASC', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  getPublishedLessons: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM lessons WHERE published = 1 ORDER BY date ASC', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  getDraftLessons: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM lessons WHERE published = 0 ORDER BY date ASC', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  createUser: (name, email, password, role) => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, password, role],
        function (err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  createLessonWithTypes: (
    title, date, time, venue,
    qtyStandard, qtyStudent, qtySenior,
    priceStandard, priceStudent, priceSenior,
    published
  ) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO lessons (
          title, date, time, venue,
          ticket_quantity_standard, ticket_quantity_student, ticket_quantity_senior,
          ticket_price_standard, ticket_price_student, ticket_price_senior,
          published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          title, date, time, venue,
          qtyStandard, qtyStudent, qtySenior,
          priceStandard, priceStudent, priceSenior,
          published
        ],
        function (err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  updateLessonWithTypes: (
    id, title, date, time, venue,
    qtyStandard, qtyStudent, qtySenior,
    priceStandard, priceStudent, priceSenior
  ) => {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE lessons SET 
          title = ?, date = ?, time = ?, venue = ?,
          ticket_quantity_standard = ?, ticket_quantity_student = ?, ticket_quantity_senior = ?,
          ticket_price_standard = ?, ticket_price_student = ?, ticket_price_senior = ?
        WHERE id = ?`,
        [
          title, date, time, venue,
          qtyStandard, qtyStudent, qtySenior,
          priceStandard, priceStudent, priceSenior,
          id
        ],
        function (err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  bookMultipleTickets: (lessonId, userId, qtyStandard, qtyStudent, qtySenior) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        const insert = db.prepare('INSERT INTO bookings (lesson_id, user_id, ticket_type) VALUES (?, ?, ?)');

        for (let i = 0; i < qtyStandard; i++) insert.run(lessonId, userId, 'standard');
        for (let i = 0; i < qtyStudent; i++) insert.run(lessonId, userId, 'student');
        for (let i = 0; i < qtySenior; i++) insert.run(lessonId, userId, 'senior');

        insert.finalize();

        db.run(
          `UPDATE lessons SET
            ticket_quantity_standard = ticket_quantity_standard - ?,
            ticket_quantity_student = ticket_quantity_student - ?,
            ticket_quantity_senior = ticket_quantity_senior - ?
           WHERE id = ?`,
          [qtyStandard, qtyStudent, qtySenior, lessonId],
          function (err) {
            if (err) reject(err);
            else resolve();
          }
        );
      });
    });
  },

  getLessonById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM lessons WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  publishLesson: (id) => {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      db.run(
        'UPDATE lessons SET published = 1, published_at = ? WHERE id = ?',
        [now, id],
        function (err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  deleteLesson: (id) => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM lessons WHERE id = ?', [id], function (err) {
        if (err) reject(err);
        else resolve();
      });
    });
  },

  getAllBookings: () => {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT b.id, u.name, l.title, l.date, l.time 
         FROM bookings b 
         JOIN users u ON b.user_id = u.id 
         JOIN lessons l ON b.lesson_id = l.id 
         ORDER BY l.date`,
        [],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  },

  getUserBookings: (userId) => {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT b.id, l.title, l.date, l.time, b.ticket_type
         FROM bookings b 
         JOIN lessons l ON b.lesson_id = l.id 
         WHERE b.user_id = ? 
         ORDER BY l.date`,
        [userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  },

  getTicketBreakdown: () => {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT l.id AS lesson_id, l.title, 
                COUNT(b.id) AS total_bookings,
                SUM(CASE WHEN b.ticket_type = 'standard' THEN 1 ELSE 0 END) AS standard_count,
                SUM(CASE WHEN b.ticket_type = 'student' THEN 1 ELSE 0 END) AS student_count,
                SUM(CASE WHEN b.ticket_type = 'senior' THEN 1 ELSE 0 END) AS senior_count
         FROM lessons l
         LEFT JOIN bookings b ON l.id = b.lesson_id
         GROUP BY l.id
         ORDER BY l.date ASC`,
        [],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  },

  getSiteSettings: () => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM settings WHERE id = 1', (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  updateSiteSettings: (name, description, theme) => {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE settings SET name = ?, description = ?, theme = ? WHERE id = 1',
        [name, description, theme],
        function (err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
};
