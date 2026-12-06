db = db.getSiblingDB('tienda_web');

db.productos.insertMany([
  {
    nombre: "Laptop ASUS",
    categoria: "Computadoras",
    precio: 15999,
    stock: 10,
    marca: "ASUS"
  },
  {
    nombre: "Teclado Razer",
    categoria: "Computadoras",
    precio: 2000,
    stock: 9,
    marca: "Razer"
  },
  {
    nombre: "Audifonos",
    categoria: "Electronicos",
    precio: 4000,
    stock: 1,
    marca: "Apple"
  }
]);