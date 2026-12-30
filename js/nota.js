// Genera el detalle de la nota referencial antes de abrir WhatsApp.
function abrirNota(){
  if(!carrito.length){mostrarMensaje("Agrega productos antes de continuar.");return;}
  document.getElementById("panelCarrito").classList.remove("abierto");
  document.getElementById("detalleNota").innerHTML=carrito.map(l=>{const p=productos.find(x=>Number(x.id)===Number(l.id));return `<p>${escapar(p.nombre)} — ${l.cantidad} × ${formatoSoles(precioActual(p))} = <b>${formatoSoles(precioActual(p)*l.cantidad)}</b></p>`;}).join("")+`<hr><h3>Total: ${formatoSoles(totalCarrito())}</h3>`;
  const cliente=clienteActual();
  if(cliente){document.getElementById("notaNombre").value=`${cliente.nombres} ${cliente.apellidos}`;document.getElementById("notaTelefono").value=cliente.telefono;}
  document.getElementById("modalNota").classList.remove("oculto");
}
function textoNota(nombre,telefono,referencia,fecha){
  const lineas=carrito.map(l=>{const p=productos.find(x=>Number(x.id)===Number(l.id));return `• ${p.nombre}: ${l.cantidad} x ${formatoSoles(precioActual(p))} = ${formatoSoles(precioActual(p)*l.cantidad)}`;});
  return `NOTA DE PEDIDO - Bella Store\nReferencia: ${referencia}\nFecha: ${fecha}\nCliente: ${nombre}\nTeléfono: ${telefono}\n\n${lineas.join("\n")}\n\nTOTAL: ${formatoSoles(totalCarrito())}\nDocumento referencial, no es comprobante de pago.`;
}
