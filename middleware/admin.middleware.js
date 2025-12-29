function adminMiddleware(req, res, next) {
  // Sprawdzamy, czy w sesji istnieje użytkownik
  if (req.session && req.session.user) {
    // użytkownik zalogowany
    if (req.session.user.role === "admin"){
        next();
    } else {
        // nie admin
        return res.status(403).json({error: 'Forbiden'})
    }
  } else {
    // nie ma dostępu
    res.status(401).json({ error: 'Unauthorized' });
  }
}

module.exports = adminMiddleware;