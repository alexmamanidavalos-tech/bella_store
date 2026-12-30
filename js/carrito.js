// Carrito separado por cliente y persistente en el navegador.
function claveCarrito(){
  const cliente=clienteActual();
  return cliente?`bella_carrito_${cliente.telefono}`:"bella_carrito_invitado";
}
let carrito=JSON.parse(localStorage.getItem(claveCarrito())||"[]");
function guardarCarrito(){localStorage.setItem(claveCarrito(),JSON.stringify(carrito));renderizarCarrito();}
function cargarCarritoDeCuenta(){carrito=JSON.parse(localStorage.getItem(claveCarrito())||"[]");renderizarCarrito();}
function agregarAlCarrito(id){
  const p=productos.find(x=>Number(x.id)===Number(id));if(!p)return;
  const linea=carrito.find(x=>Number(x.id)===Number(id));const cantidad=linea?linea.cantidad:0;
  if(cantidad>=Number(p.stock)){mostrarMensaje("No hay más unidades disponibles.");return;}
  if(linea)linea.cantidad++;else carrito.push({id:p.id,cantidad:1});
  guardarCarrito();mostrarMensaje("Producto agregado al carrito.");
}
function cambiarCantidad(id,cambio){
  const linea=carrito.find(x=>Number(x.id)===Number(id));const p=productos.find(x=>Number(x.id)===Number(id));if(!linea||!p)return;
  const nueva=linea.cantidad+cambio;if(nueva<=0)carrito=carrito.filter(x=>Number(x.id)!==Number(id));
  else if(nueva<=Number(p.stock))linea.cantidad=nueva;else mostrarMensaje("La cantidad supera el stock disponible.");
  guardarCarrito();
}
function quitarDelCarrito(id){carrito=carrito.filter(x=>Number(x.id)!==Number(id));guardarCarrito();}
function totalCarrito(){return carrito.reduce((s,l)=>{const p=productos.find(x=>Number(x.id)===Number(l.id));return s+(p?precioActual(p)*l.cantidad:0);},0);}
function renderizarCarrito(){
  const cantidad=carrito.reduce((s,l)=>s+l.cantidad,0);
  document.getElementById("contadorCarrito").textContent=cantidad;
  document.getElementById("totalCarrito").textContent=formatoSoles(totalCarrito());
  document.getElementById("itemsCarrito").innerHTML=carrito.map(l=>{const p=productos.find(x=>Number(x.id)===Number(l.id));if(!p)return "";
    return `<div class="item-carrito"><div><strong>${escapar(p.nombre)}</strong><br>${formatoSoles(precioActual(p))} c/u<br><button class="enlace" onclick="quitarDelCarrito(${p.id})">Quitar</button></div><div class="controles-cantidad"><button onclick="cambiarCantidad(${p.id},-1)">−</button><b>${l.cantidad}</b><button onclick="cambiarCantidad(${p.id},1)">+</button></div></div>`;
  }).join("")||"<p>Tu carrito está vacío.</p>";
}
