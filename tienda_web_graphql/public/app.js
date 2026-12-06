const GRAPHQL_URL = '/graphql';
const formulario = document.getElementById('form-producto');
const productoId = document.getElementById('producto-id');
const nombre = document.getElementById('nombre');
const descripcion = document.getElementById('descripcion');
const precio = document.getElementById('precio');
const stock = document.getElementById('stock');
const categoria = document.getElementById('categoria');
const listaProductos = document.getElementById('lista-productos');
const totalProductos = document.getElementById('total-productos');
const mensaje = document.getElementById('mensaje');
const tituloFormulario = document.getElementById('titulo-formulario');
const btnGuardar = document.getElementById('btn-guardar');
const btnCancelar = document.getElementById('btn-cancelar');
const btnRecargar = document.getElementById('btn-recargar');

function mostrarMensaje(texto, tipo = 'exito') {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}

function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caracter]);
}

// Todas las operaciones del frontend se envían al endpoint GraphQL.
async function solicitarGraphQL(consulta, variables = {}) {
  const respuesta = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: consulta, variables })
  });

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(resultado.errors?.[0]?.message || `Error HTTP ${respuesta.status}`);
  }
  if (resultado.errors?.length) {
    throw new Error(resultado.errors[0].message);
  }
  return resultado.data;
}

const CAMPOS_PRODUCTO = `
  _id
  nombre
  descripcion
  precio
  stock
  categoria
`;

// QUERY: consultar y mostrar todos los productos.
async function cargarProductos() {
  listaProductos.textContent = 'Cargando productos...';
  totalProductos.textContent = 'Consultando...';
  try {
    const datos = await solicitarGraphQL(`
      query ConsultarProductos {
        productos { ${CAMPOS_PRODUCTO} }
      }
    `);
    const productos = datos.productos;
    if (!Array.isArray(productos)) {
      throw new Error('GraphQL no devolvió una lista válida.');
    }

    totalProductos.textContent = `${productos.length} producto(s) registrado(s)`;
    if (productos.length === 0) {
      listaProductos.textContent = 'Todavía no hay productos registrados.';
      return;
    }

    listaProductos.innerHTML = productos.map(producto => `
      <article class="producto">
        <h3>${escaparHTML(producto.nombre)}</h3>
        <p>${escaparHTML(producto.descripcion || 'Sin descripción')}</p>
        <p class="precio">
          ${Number(producto.precio).toLocaleString('es-MX', {
            style: 'currency', currency: 'MXN'
          })}
        </p>
        <p><strong>Stock:</strong> ${escaparHTML(producto.stock)}</p>
        <p><strong>Categoría:</strong> ${escaparHTML(producto.categoria || 'General')}</p>
        <div class="acciones-producto">
          <button type="button" data-accion="editar" data-id="${escaparHTML(producto._id)}">Editar</button>
          <button type="button" class="eliminar" data-accion="eliminar" data-id="${escaparHTML(producto._id)}">Eliminar</button>
        </div>
      </article>
    `).join('');
  } catch (error) {
    listaProductos.textContent = 'No fue posible cargar los productos.';
    totalProductos.textContent = 'Error de conexión';
    mostrarMensaje(error.message, 'error');
  }
}

// MUTATION: registrar un producto o actualizar uno existente.
formulario.addEventListener('submit', async evento => {
  evento.preventDefault();
  const id = productoId.value;
  const datosProducto = {
    nombre: nombre.value.trim(),
    descripcion: descripcion.value.trim(),
    precio: Number(precio.value),
    stock: Number(stock.value),
    categoria: categoria.value.trim() || 'General'
  };

  if (
    !datosProducto.nombre || precio.value === '' || stock.value === '' ||
    !Number.isFinite(datosProducto.precio) || datosProducto.precio < 0 ||
    !Number.isInteger(datosProducto.stock) || datosProducto.stock < 0
  ) {
    mostrarMensaje('Revisa el nombre, el precio y el stock.', 'error');
    return;
  }

  btnGuardar.disabled = true;
  try {
    let resultado;
    if (id) {
      resultado = await solicitarGraphQL(`
        mutation ActualizarProducto($id: ID!, $input: ProductoInput!) {
          actualizarProducto(id: $id, input: $input) {
            mensaje
            producto { ${CAMPOS_PRODUCTO} }
          }
        }
      `, { id, input: datosProducto });
      mostrarMensaje(resultado.actualizarProducto.mensaje || 'Producto actualizado correctamente.');
    } else {
      resultado = await solicitarGraphQL(`
        mutation CrearProducto($input: ProductoInput!) {
          crearProducto(input: $input) {
            mensaje
            producto { ${CAMPOS_PRODUCTO} }
          }
        }
      `, { input: datosProducto });
      mostrarMensaje(resultado.crearProducto.mensaje || 'Producto registrado correctamente.');
    }
    limpiarFormulario();
    await cargarProductos();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  } finally {
    btnGuardar.disabled = false;
  }
});

// QUERY individual para editar y MUTATION para eliminar.
listaProductos.addEventListener('click', async evento => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;
  const id = boton.dataset.id;
  const accion = boton.dataset.accion;

  if (accion === 'editar') {
    try {
      const datos = await solicitarGraphQL(`
        query ConsultarProducto($id: ID!) {
          producto(id: $id) { ${CAMPOS_PRODUCTO} }
        }
      `, { id });
      const producto = datos.producto;
      if (!producto) throw new Error('No se encontró el producto.');
      productoId.value = producto._id;
      nombre.value = producto.nombre;
      descripcion.value = producto.descripcion || '';
      precio.value = producto.precio;
      stock.value = producto.stock;
      categoria.value = producto.categoria || '';
      tituloFormulario.textContent = 'Editar producto';
      btnGuardar.textContent = 'Guardar cambios';
      btnCancelar.hidden = false;
      formulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nombre.focus();
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  }

  if (accion === 'eliminar') {
    if (!window.confirm('¿Seguro que deseas eliminar este producto?')) return;
    boton.disabled = true;
    try {
      const datos = await solicitarGraphQL(`
        mutation EliminarProducto($id: ID!) {
          eliminarProducto(id: $id) { mensaje }
        }
      `, { id });
      if (productoId.value === id) limpiarFormulario();
      mostrarMensaje(datos.eliminarProducto.mensaje || 'Producto eliminado correctamente.');
      await cargarProductos();
    } catch (error) {
      mostrarMensaje(error.message, 'error');
      boton.disabled = false;
    }
  }
});

function limpiarFormulario() {
  formulario.reset();
  productoId.value = '';
  tituloFormulario.textContent = 'Registrar producto';
  btnGuardar.textContent = 'Guardar producto';
  btnCancelar.hidden = true;
}

btnCancelar.addEventListener('click', limpiarFormulario);
btnRecargar.addEventListener('click', cargarProductos);
cargarProductos();
