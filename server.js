const express = require('express');
const sessionConfig = require('./config/session');


const app = express();

// middleware globalne
app.use(express.json());
app.use(sessionConfig);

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
