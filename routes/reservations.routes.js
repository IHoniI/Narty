const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/auth.middleware');


router.get('/', authMiddleware, async (req, res) =>{
    try{
        // id użytkownika z sesji
        const userID = req.session.user.id;

        // pytanie bazy
        const [rows] = await pool.query(
            `SELECT r.id, r.start_date, r.end_date, r.status, r.total_price,
            s.type, s.model, s.size
            FROM reservations r
            JOIN ski_equipment s ON r.ski_id = s.id
            WHERE r.user_id = ?
            ORDER BY r.start_date DESC`, [userID]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Błąd serwera'});
    }
});
module.exports = router;