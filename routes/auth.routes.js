const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcrypt');

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // 1. Walidacja
  if (!email || !password) {
    return res.status(400).json({ error: 'Email i hasło są wymagane' });
  }

  try {
    // 2. Pobranie użytkownika z bazy
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Nieprawidłowy login lub hasło' });
    }

    const user = rows[0];

    // 3. Weryfikacja hasła
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Nieprawidłowy login lub hasło' });
    }

    // 4. Tworzenie sesji
    req.session.user = { id: user.id, role: user.role };

    // 5. Odpowiedź
    res.json({ status: 'success' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Błąd serwera' });
  }
});

router.post('/register', async (req, res) => {
    const {email, password} = req.body;

    if(!email || !password){
        return res.status(400).json({error: 'Email i hasło wymagane'});
    }

    try{
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

        if (rows.length !== 0) {
            return res.status(409).json({ error: 'Użytkownik już istnieje' });
        }

        const hashed_password = await bcrypt.hash(password, 10);

        // Wstawienie użytkownika do bazy
        const [result] = await pool.query(
          'INSERT INTO users (email, password_hash, role, created_at) VALUES (?, ?, ?, ?)', 
          [email, hashed_password, "user", new Date()]
        );

        // Sesja od razu po rejestracji, użytkownik nie musi się logować
        req.session.user = {
            id: result.insertId,
            role: "user"
        };

        res.json({status: "success"});

    }catch (err){
        console.error(err);
        res.status(500).json({ error: 'Błąd serwera' });
    }
});

module.exports = router;
