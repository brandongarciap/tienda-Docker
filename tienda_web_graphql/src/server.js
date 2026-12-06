require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const { createHandler } = require('graphql-http/lib/use/express');
const conectarDB = require('../config/db');
const { schema, root } = require('./graphql/schema');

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

// GraphQL usa un único endpoint para consultas y mutaciones.
app.all('/graphql', createHandler({ schema, rootValue: root }));

async function iniciarServidor() {
  try {
    await conectarDB();
    app.listen(PORT, () => {
      console.log(`Servidor disponible en http://localhost:${PORT}`);
      console.log(`Endpoint GraphQL: http://localhost:${PORT}/graphql`);
    });
  } catch (error) {
    console.error('Error al iniciar:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
