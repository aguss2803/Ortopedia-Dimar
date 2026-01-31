const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Rutas de datos
const STOCK_FILE = path.join(__dirname, 'public', 'stock.json');
const OFERTAS_FILE = path.join(__dirname, 'data', 'ofertas.json');

// Crear directorio de datos si no existe
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

// Crear archivo de ofertas si no existe
if (!fs.existsSync(OFERTAS_FILE)) {
    fs.writeFileSync(OFERTAS_FILE, JSON.stringify([], null, 2));
}

// ========== RUTAS ==========

// GET: Obtener stock
app.get('/api/stock', (req, res) => {
    try {
        const data = fs.readFileSync(STOCK_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Error al leer el stock' });
    }
});

// POST: Guardar stock
app.post('/api/stock', (req, res) => {
    try {
        fs.writeFileSync(STOCK_FILE, JSON.stringify(req.body, null, 2));
        res.json({ success: true, message: 'Stock actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al guardar el stock' });
    }
});

// GET: Obtener ofertas
app.get('/api/ofertas', (req, res) => {
    try {
        const data = fs.readFileSync(OFERTAS_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Error al leer las ofertas' });
    }
});

// POST: Guardar ofertas
app.post('/api/ofertas', (req, res) => {
    try {
        fs.writeFileSync(OFERTAS_FILE, JSON.stringify(req.body, null, 2));
        res.json({ success: true, message: 'Ofertas actualizadas correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al guardar las ofertas' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});
