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

router.post('/', authMiddleware, async (req, res) =>{
        const userID = req.session.user.id;
        const { ski_id, start_date, end_date } = req.body;
        
         if (!ski_id || !start_date || !end_date) {
            return res.status(400).json({ error: 'Brakuje danych' });
        }

        const start = new Date(start_date);
        const end = new Date(end_date);

        if (end <= start) {
            return res.status(400).json({ error: 'Nieprawidłowy zakres dat' });
        }

        const connection = await pool.getConnection();
    try{
        // Start transakcji
        await connection.beginTransaction();

        const [skiRows] = await connection.query(
            `SELECT price_per_day
            FROM ski_equipment
            WHERE id = ? AND is_active = true`, [ski_id]
        );

        if (skiRows.length === 0) {
            throw new Error('Sprzęt niedostępny')
        }

        const pricePerDay = skiRows[0].price_per_day;

        const [conflicts] = await connection.query(
            `SELECT id FROM reservations
            WHERE ski_id = ? AND status != 'cancelled'
            AND NOT(
                end_date < ?
                OR start_date > ?
            )`, [ski_id, start, end]
        );

        if (conflicts.length > 0) {
        throw new Error('Sprzęt jest już zarezerwowany w tym terminie');
        }

        // liczenie ceny
        const MS_PER_DAY = 1000 * 60 * 60 * 24;
        const days = Math.ceil((end - start) / MS_PER_DAY);

        const totalPrice = days * pricePerDay;

        const [result] = await connection.query(
            `INSERT INTO reservations 
            (user_id, ski_id, start_date, end_date, status, total_price, created_at)
            VALUES(?, ?, ?, ?, 'reserved', ?, ?)`, [userID, ski_id, start, end, totalPrice, new Date()]
        );

        await connection.commit();
    
        res.json({
            status: 'success',
            reservation_id: result.insertId,
            total_price: totalPrice
        });

    } catch (err) {
         await connection.rollback();
        console.error(err);
        res.status(400).json({ error: err.message });
    } finally {
        connection.release();
    }
});

router.patch('/:id', authMiddleware, async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Nieprawidłowe ID' });
    }
    
    const userID = req.session.user.id;
    
    try{
        const [result] = await pool.query(
            `UPDATE reservations
            SET status = 'cancelled'
            WHERE id = ? AND user_id = ? AND status != 'cancelled'
            `, [id, userID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({error: 'Nie znaleziono podanej rezerwacji lub jest już anulowana'})
        }

       res.json({ status: 'success', message: 'Rezerwacja została anulowana.' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
})

router.delete('/:id', authMiddleware, async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ error: 'Nieprawidłowe ID' });
    }
    
    const userID = req.session.user.id;
    
    try{
        const [result] = await pool.query(
            `DELETE FROM reservations
            WHERE id = ? AND user_id = ? AND status = 'cancelled'
            `, [id, userID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({error: 'Nie można usunąć podanej rezerwacji'})
        }

       res.json({ status: 'success', message: 'Rezerwacja została usunięta.' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
})

module.exports = router;