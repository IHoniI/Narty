const express = require('express');
const sessionConfig = require('./config/session');
const path = require('path');
const pageAuth = require('./middleware/pageAuth.middleware');

const app = express();

// middleware globalne
app.use(express.json());
app.use(sessionConfig);

// --- CHRONIONE STRONY HTML ---
app.get('/rent.html', pageAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'rent.html'));
});

app.get('/reservations.html', pageAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'reservations.html'));
});

app.use(express.static(path.join(__dirname, 'public'))); // serwuje public/

// logowanie i rejestorwanie
const authRoutes = require('./routes/auth.routes');
app.use('/auth', authRoutes); 

// rezerwacje
const reservationsRoutes = require('./routes/reservations.routes');
app.use('/reservations', reservationsRoutes);

// wyświetlanie dostępnych nart
const skiRoutes = require('./routes/ski.routes');
app.use('/ski_equipment', skiRoutes);

// testowy endpoint sprawdza sesje
app.get('/test-session', (req, res) => {
  if (!req.session.views) {
    req.session.views = 1;
  } else {
    req.session.views++;
  }
  res.json({ views: req.session.views });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
