/*
jak długo użytkownik jest zalogowany
jak działa cookie
gdzie trzymana jest sesja
*/

require('dotenv').config();
const session = require('express-session');

const sessionConfig = session({
  name: 'sid', // nazwa cookie 
  secret: process.env.SESSION_SECRET,
  resave: false, // nie zapisujemy sesji ponownie
  saveUninitialized: false, // nie tworzy sesji dla niezalogowanych użytkowników
  cookie: {
    httpOnly: true,
    secure: false, // HTTP nie HTTPS
    maxAge: 1000 * 60 * 30 // 30 minut
  }
});

module.exports = sessionConfig;
