const { buildSchema } = require('graphql');
const Producto = require('../models/Producto');

const schema = buildSchema(`
  type Producto {
    _id: ID!
    nombre: String!
    descripcion: String
    precio: Float!
    stock: Int!
    categoria: String
  }

  input ProductoInput {
    nombre: String!
    descripcion: String
    precio: Float!
    stock: Int!
    categoria: String
  }

  type ResultadoOperacion {
    mensaje: String!
    producto: Producto
  }

  type Query {
    productos: [Producto!]!
    producto(id: ID!): Producto
  }

  type Mutation {
    crearProducto(input: ProductoInput!): ResultadoOperacion!
    actualizarProducto(id: ID!, input: ProductoInput!): ResultadoOperacion!
    eliminarProducto(id: ID!): ResultadoOperacion!
  }
`);

const root = {
  productos: async () => Producto.find().exec(),

  producto: async ({ id }) => Producto.findById(id).exec(),

  crearProducto: async ({ input }) => {
    const nuevoProducto = new Producto(input);
    await nuevoProducto.save();
    return {
      mensaje: 'Producto registrado correctamente.',
      producto: nuevoProducto
    };
  },

  actualizarProducto: async ({ id, input }) => {
    const productoActualizado = await Producto.findByIdAndUpdate(
      id,
      input,
      { new: true, runValidators: true }
    ).exec();
    if (!productoActualizado) throw new Error('No se encontró el producto.');
    return {
      mensaje: 'Producto actualizado correctamente.',
      producto: productoActualizado
    };
  },

  eliminarProducto: async ({ id }) => {
    const productoEliminado = await Producto.findByIdAndDelete(id).exec();
    if (!productoEliminado) throw new Error('No se encontró el producto.');
    return {
      mensaje: 'Producto eliminado correctamente.',
      producto: productoEliminado
    };
  }
};

module.exports = { schema, root };
