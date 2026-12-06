const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto'); // Corregido a 2 puntos

// GET: Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    const productos = await Producto.find();
    res.json(productos); // Devuelve la lista/arreglo de productos
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error: error.message });
  }
});

// POST: Registrar un nuevo producto
router.post('/', async (req, res) => {
  try {
    const nuevoProducto = new Producto(req.body);
    await nuevoProducto.save();
    res.status(201).json(nuevoProducto);
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al guardar producto', error: error.message });
  }
});

module.exports = router;