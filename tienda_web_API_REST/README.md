# tienda_web con GraphQL

## Requisitos
- Node.js 20 o superior
- MongoDB en ejecución

## Instalación
Desde esta carpeta ejecuta:

```bash
npm install
```

El archivo `.env` incluido usa `mongodb://127.0.0.1:27017/tienda_web`. Ajusta `MONGODB_URI` si tu MongoDB está en otro lugar.

## Ejecutar

```bash
npm run dev
```

Abre http://localhost:3000. El endpoint GraphQL es http://localhost:3000/graphql.

## Operaciones GraphQL
- Query `productos`
- Query `producto(id: ID!)`
- Mutation `crearProducto(input: ProductoInput!)`
- Mutation `actualizarProducto(id: ID!, input: ProductoInput!)`
- Mutation `eliminarProducto(id: ID!)`

El frontend usa GraphQL para las operaciones CRUD. MongoDB y el modelo Mongoose se conservan.
