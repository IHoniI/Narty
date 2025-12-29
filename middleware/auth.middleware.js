function authMiddleware(req, res, next) {
  // Sprawdzamy, czy w sesji istnieje użytkownik
  if (req.session && req.session.user) {
    // użytkownik zalogowany → przechodzimy dalej
    next();
  } else {
    // brak sesji lub niezalogowany → 401 Unauthorized
    res.status(401).json({ error: 'Unauthorized' });
  }
}

module.exports = authMiddleware;