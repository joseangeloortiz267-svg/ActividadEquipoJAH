const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet()); 
app.use(express.json());
app.use(cookieParser()); 
app.use(express.static('public'));

const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error(err.message);
    console.log('Conectado a la base de datos SQLite.');
});

db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    correo TEXT UNIQUE,
    password TEXT
)`);


app.post('/api/registro', async (req, res) => {
    const { correo, password } = req.body;
    if (!correo || !password) return res.status(400).json({ error: 'Faltan datos' });

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const sql = `INSERT INTO usuarios (correo, password) VALUES (?, ?)`;
        db.run(sql, [correo, hashedPassword], function(err) {
            if (err) return res.status(400).json({ error: 'El usuario ya existe' });
            res.status(201).json({ mensaje: 'Usuario registrado exitosamente', id: this.lastID });
        });
    } catch (error) {
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

app.post('/api/login', (req, res) => {
    const { correo, password } = req.body;

    const sql = `SELECT * FROM usuarios WHERE correo = ?`;
    db.get(sql, [correo], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Error del servidor' });
        if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(401).json({ error: 'Credenciales inválidas' });

        const token = jwt.sign({ id: user.id, correo: user.correo }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: false, // Cambiar a true si usas HTTPS en producción
            sameSite: 'strict'
        });

        res.status(200).json({ mensaje: 'Login exitoso' });
    });
});

const verificarToken = (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: 'Acceso denegado, inicia sesión' });

    try {
        const verificado = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verificado;
        next();
    } catch (error) {
        res.status(400).json({ error: 'Token no válido' });
    }
};

app.get('/api/protegida', verificarToken, (req, res) => {
    res.status(200).json({
        mensaje: '¡Éxito! Estás viendo información confidencial.',
        usuario: req.user.correo
    });
});

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

