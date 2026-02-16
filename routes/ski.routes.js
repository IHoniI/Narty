const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const adminMiddleware = require('../middleware/admin.middleware');


router.get('/', async (req, res) => {

    const {id, start_date, end_date, type, model, size, max_price} = req.query;

    try{
        const params = [];

        let sql =
            `SELECT s.id, s.type, s.model, s.size, s.price_per_day, s.image_url, s.is_active
            FROM ski_equipment s
            WHERE s.is_active = true`;

        if ((start_date && !end_date) || (!start_date && end_date)) {
            return res.status(400).json({ error: 'Podaj oba parametry daty' });
        }

        if (start_date && end_date){
            sql += ` AND s.id NOT IN (
            SELECT r.ski_id
            FROM reservations r
            WHERE r.status != 'cancelled'
            AND NOT (
                r.end_date < ?
                OR r.start_date > ?
                )
            )`
            params.push(start_date, end_date)
        }

        if (id) {
            sql += ' AND s.id = ?';
            params.push(Number(id));
        } else {

            if (max_price) {
                sql += ' AND s.price_per_day <= ?';
                params.push(Number(max_price));
            }

            if (type) {
                sql += ' AND s.type = ?';
                params.push(type);
            }

            if (model) {
                sql += ' AND s.model = ?';
                params.push(model);
            }

            if (size) {
                sql += ' AND s.size = ?';
                params.push(size);
            }
        }

        sql += ' ORDER BY s.type'

        const [rows] = await pool.query(sql, params);

        return res.json(rows)

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Błąd serwera'});
    }
});

router.post("/", adminMiddleware, async (req, res) =>{
    const {type, model, size, price_per_day, image_url, is_active } = req.body;
    
    if (!type || !model || !size || typeof is_active !== 'boolean'){
        return res.status(400).json({error: "Brakuje części danych"});
    }

    try{
        await pool.query(
            `INSERT INTO ski_equipment (type, model, size, price_per_day, image_url, is_active, created_at)
            VALUES (?, ?, ?, ?, ?)`,[type, model, size, price_per_day, image_url, is_active, new Date()]
        );

        res.json({status: 'success'})
    }catch (err){
        console.error(err);
        res.status(500).json({ error: 'Błąd serwera' });
    }
});

module.exports = router;
