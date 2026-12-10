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
├── k8s-deployment.yaml       # Manifiesto de Pods y Services para Kubernetes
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



## Despliegue y Pruebas en Kubernetes (Parte 2)

### Prerrequisitos
1. Abrir Docker Desktop -> Settings -> Kubernetes -> Enable Kubernetes -> Apply & Restart.
2. Asegurarse de tener las imágenes locales construidas (`tienda-mongodb:1.0`, `tienda-crud-rest:1.0`, `tienda-crud-graphql:1.0`). 

3. Seleccionar el contexto local de Docker Desktop:
   ```bash
   kubectl config use-context docker-desktop
   ```

### Instrucciones de Despliegue
1. Ejecutar el archivo  de Kubernetes para levantar los Pods y Services:
   ```bash
   kubectl apply -f k8s-deployment.yaml
   ```
2. Verificar que los 3 Pods estén corriendo :
   ```bash
   kubectl get pods
   kubectl get services
   ```

### Pruebas en Postman
Al exponer las APIs mediante servicios `NodePort`, solo cambia el puerto de tus peticiones de la Parte 1 (`3001` y `3002`) por los puertos asignados en Kubernetes (`30001` y `30002`):

**API REST:** `http://localhost:30001` (usando tus mismas rutas del CRUD de `tienda_web`).
**API GraphQL:** `http://localhost:30002/graphql` (peticiones `POST` con `Body -> GraphQL`).


### Eliminar despliegue (Opcional)
```bash
kubectl delete -f k8s-deployment.yaml
```

## Conclusiones del Equipo

**Comparativa entre REST y GraphQL:** Implementar el mismo CRUD para `tienda_web` bajo ambas arquitecturas mostró claramente diferencias. REST facilita operaciones  usando rutas y métodos HTTP bien definidos (`GET`, `POST`, `PUT`, `DELETE`), mientras que GraphQL usa las consultas y mutaciones en un solo endpoint, permitiendo solicitar únicamente los campos necesarios y evitando el exceso o falta de datos (*over-fetching* / *under-fetching*).
**Orquestación con Docker Compose vs. Kubernetes:** Mientras que Docker Compose agiliza el levantamiento local de servicios mediante una red puente (`tienda-net`), Kubernetes ofrece una arquitectura orientada a producción mediante `Deployments` y `Services`.

