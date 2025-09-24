DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS settings;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT,
  password TEXT,
  role TEXT
);

INSERT INTO users (name, email, password, role) VALUES ('Organiser A', 'organiser@example.com', '1234', 'organiser');
INSERT INTO users (name, email, password, role) VALUES ('Attendee A', 'attendee@example.com', '1234', 'attendee');

CREATE TABLE lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  date TEXT,
  time TEXT,
  venue TEXT,
  ticket_quantity_standard INTEGER DEFAULT 0,
  ticket_quantity_student INTEGER DEFAULT 0,
  ticket_quantity_senior INTEGER DEFAULT 0,
  ticket_price_standard REAL DEFAULT 0.0,
  ticket_price_student REAL DEFAULT 0.0,
  ticket_price_senior REAL DEFAULT 0.0,
  published INTEGER DEFAULT 0,
  published_at TEXT
);

INSERT INTO lessons (title, date, time, venue,
  ticket_quantity_standard, ticket_quantity_student, ticket_quantity_senior,
  ticket_price_standard, ticket_price_student, ticket_price_senior, published
) VALUES
('Fitness Bootcamp', '2025-08-01', '08:00', 'East Coast Park', 20, 10, 5, 20.0, 15.0, 10.0, 1),
('HIIT Session', '2025-08-03', '09:30', 'Sports Hub Gym', 15, 10, 5, 25.0, 18.0, 12.0, 1),
('Morning Yoga', '2025-08-05', '07:00', 'Botanic Gardens', 25, 15, 10, 15.0, 10.0, 8.0, 1),
('Zumba Class', '2025-08-07', '18:00', 'Community Hall', 30, 20, 15, 18.0, 12.0, 10.0, 1),
('Strength Training', '2025-08-10', '10:00', 'Fitness First', 10, 8, 4, 30.0, 20.0, 15.0, 0),
('Pilates Core', '2025-08-12', '11:00', 'Reformer Studio', 12, 8, 5, 28.0, 20.0, 14.0, 0),
('Spinning Class', '2025-08-15', '17:30', 'Cycle Studio', 20, 10, 8, 22.0, 18.0, 12.0, 0),
('Kickboxing Intro', '2025-08-18', '19:00', 'Fight Gym', 15, 10, 5, 26.0, 18.0, 14.0, 0);

CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lesson_id INTEGER,
  user_id INTEGER,
  ticket_type TEXT
);

CREATE TABLE settings (
  id INTEGER PRIMARY KEY,
  name TEXT,
  description TEXT,
  theme TEXT
);

INSERT INTO settings (id, name, description, theme) VALUES (1, 'Fit Tgt', 'Lets Stay Fit Together!', 'dark');
