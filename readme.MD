# API REST vs GraphQL con Docker
Integrantes: Brandon García Espinosa, Abner Felipe Coronel Caro y Emiliano Guzmán López
Registros: 24310124, 24310125, 24310146

### Ejecución con Docker
Levantar contenedores y construir imagenes
**docker compose up --build -d**

Detener contenedores
**docker compose down**

## Estructura de Proyecto 

```text
tienda-docker/
├── tienda-web_API_REST/      # API REST
│   ├── config/db.js          # Conexión a MongoDB
│   ├── src/
│   │   ├── models/           # Modelo Mongoose Producto
│   │   ├── routes/           # CRUD REST
│   │   └── server.js         # Servidor Express REST
│   ├── public/               #App WEB
│   ├── Dockerfile            # Imagen Docker para REST
│   └── package.json
│
├── tienda-graphql/           # API GraphQL
│   ├── config/db.js          # Conexión a MongoDB
│   ├── src/
│   │   ├── graphql/          # Queries y Mutations
│   │   ├── models/           # Modelo Mongoose Producto
│   │   └── server.js         # Servidor Express GraphQL
│   ├── public/               #App WEB
│   ├── Dockerfile            # Imagen Docker para GraphQL
│   └── package.json
│
├── mongo-seed/               # Base de datos 
│   ├── init.js               # Datos iniciales
│   └── Dockerfile            # Imagen de MongoDB 
│
├── docker-compose.yml        # Orquestación de los 3 contenedores, red y volumen
└── README.md                 # Documentación del proyecto
```


### Pruebas de Postman:
**API REST**
ENDPOINT: localhost:3001/api/productos
```json
GET localhost:3001/api/productos
```
```json
GET por ID: localhost:3001/api/productos/<"id">
```
POST:
```json
/api/productos/
         {
        nombre:"";
        categoria"":
        precio:
        stock:
        marca:""
      }
```
PUT /api/productos/<"id">
```json

    {
        nombre:"";
        categoria"":
        precio:
        stock:
        marca:""
      }
```
Eliminar:
```json
DELETE /api/productos<"id">
```
**API GRAPHQL**

ENDPOINT: localhost:3002/graphql

### Todos las operaciones del CRUD con método POST:

```graphql
Consultar:
query {
  productos {
    _id
    nombre
    precio
    stock
    categoria
  }
}
Consultar por ID 
 query {
  producto(id: "id") {
    _id
    nombre
    precio
    stock
  }
}
Crear un producto
mutation {
  crearProducto(input: {
    nombre: "Silla Gamer"
    categoria: "Muebles"
    precio: 3500
    stock: 5
  }) {
    mensaje
    producto {
      _id
      nombre
      precio
    }
  }
}
Actualizar un producto:
mutation {
  actualizarProducto(
    id: "id",
    input: {
      nombre: "Silla Gamer"
      precio: 3200
      stock: 4
    }
  ) {
    mensaje
    producto {
      _id
      nombre
      precio
      stock
    }
  }
}
Eliminar un producto:
mutation {
  eliminarProducto(id: "id") {
    mensaje
    producto {
      _id
      nombre
    }
  }
}```



