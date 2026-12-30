// Registro e inicio de sesión de clientes para esta versión estática.
// Las cuentas quedan en el navegador actual. Para producción se requiere backend seguro.
function clienteActual(){
  try{return JSON.parse(localStorage.getItem("bella_sesion_cliente")||"null");}catch{return null;}
}
function telefonoNormalizado(valor){return String(valor||"").replace(/\D/g,"");}
async function hashContrasena(contrasena, sal){
  if(!window.crypto?.subtle) throw new Error("Para crear una cuenta, abre la tienda con HTTPS o desde localhost.");
  const datos=new TextEncoder().encode(`${sal}:${contrasena}`);
  const hash=await crypto.subtle.digest("SHA-256",datos);
  return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function mostrarFormulario(tipo){
  document.getElementById("formLoginUnificado").classList.toggle("oculto",tipo!=="login");
  document.getElementById("formRegistro").classList.toggle("oculto",tipo!=="cliente");
}
function renderizarAdministracion(){
  document.getElementById("panelAdmin").classList.remove("oculto");
  document.getElementById("panelCliente").classList.add("oculto");
  document.getElementById("tablaAdmin").innerHTML=productos.map(p=>`<div class="fila-admin"><span><b>${escapar(p.nombre)}</b><br>${formatoSoles(precioActual(p))} · Stock: ${p.stock}</span><span><button onclick="editarProducto(${p.id})">Editar</button> <button onclick="eliminarProducto(${p.id})">Eliminar</button></span></div>`).join("");
  document.getElementById("listaClientes").innerHTML=Datos.leerClientes().map(c=>`<div class="fila-admin"><span>${escapar(c.nombres)} ${escapar(c.apellidos)}<br>${escapar(c.telefono)}</span></div>`).join("")||"<p class='ayuda'>Aún no hay clientes registrados.</p>";
}
function renderizarCuentaCliente(){
  const cliente=clienteActual();if(!cliente)return;
  document.getElementById("panelAdmin").classList.add("oculto");
  document.getElementById("panelCliente").classList.remove("oculto");
  document.getElementById("saludoCliente").textContent=`Hola, ${cliente.nombres} ${cliente.apellidos}. Aquí puedes consultar tus pedidos.`;
  const pedidos=JSON.parse(localStorage.getItem(`bella_pedidos_${cliente.telefono}`)||"[]");
  document.getElementById("historialPedidos").innerHTML=pedidos.length?pedidos.slice().reverse().map(p=>`<div class="pedido-historico"><div><strong>Pedido ${escapar(p.referencia)}</strong><p>${escapar(p.fecha)} · ${escapar(p.estado)}</p>${p.items.map(i=>`<p>${escapar(i.nombre)} — ${i.cantidad} × ${formatoSoles(i.precio)}</p>`).join("")}</div><strong>${formatoSoles(p.total)}</strong></div>`).join(""):"<p class='ayuda'>Todavía no tienes pedidos registrados. Tus pedidos preparados desde esta cuenta aparecerán aquí.</p>";
}
function guardarPedidoLocal(referencia,fecha){
  const cliente=clienteActual();if(!cliente)return;
  const pedidos=JSON.parse(localStorage.getItem(`bella_pedidos_${cliente.telefono}`)||"[]");
  pedidos.push({referencia,fecha,estado:"Preparado para enviar por WhatsApp",total:totalCarrito(),items:carrito.map(l=>{const p=productos.find(x=>Number(x.id)===Number(l.id));return {nombre:p?.nombre||"Producto",cantidad:l.cantidad,precio:p?precioActual(p):0};})});
  localStorage.setItem(`bella_pedidos_${cliente.telefono}`,JSON.stringify(pedidos));
}
function editarProducto(id){
  const p=productos.find(x=>Number(x.id)===Number(id));if(!p)return;
  document.getElementById("productoId").value=p.id;document.getElementById("productoNombre").value=p.nombre;document.getElementById("productoDescripcion").value=p.descripcion;document.getElementById("productoCategoria").value=p.categoria;document.getElementById("productoPrecio").value=p.precio;document.getElementById("productoOferta").value=p.precioOferta||"";document.getElementById("productoStock").value=p.stock;
  document.getElementById("tituloFormularioProducto").textContent="Editar producto";document.getElementById("panelAdmin").scrollIntoView({behavior:"smooth"});
}
function eliminarProducto(id){if(!confirm("¿Eliminar este producto?"))return;productos=productos.filter(p=>Number(p.id)!==Number(id));Datos.guardarProductos(productos);renderizarCatalogo();renderizarAdministracion();}
function limpiarFormularioProducto(){document.getElementById("formProducto").reset();document.getElementById("productoId").value="";document.getElementById("tituloFormularioProducto").textContent="Agregar producto";}
