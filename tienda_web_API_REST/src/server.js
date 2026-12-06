require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const productosRoutes = require('./routes/productos');
const conectarDB = require('../config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/estado', (req, res) => {
  res.json({
    servidor: 'activo',
    baseDeDatos: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada',
    nombreBaseDatos: mongoose.connection.name || null
  });
});

app.use('/api/productos', productosRoutes);



async function iniciarServidor() {
  try {
    await conectarDB();
    app.listen(PORT, () => {
      console.log(`Servidor disponible en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
