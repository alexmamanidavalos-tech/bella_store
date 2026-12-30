// Configuración y apertura del mensaje de WhatsApp.
let configuracion = {nombreNegocio:"Bella Store",whatsapp:"51XXXXXXXXX"};
function enviarWhatsApp(texto){
  const numero=String(configuracion.whatsapp||"").replace(/\D/g,"");
  if(!numero || numero.includes("X")){mostrarMensaje("Configura el número de WhatsApp en datos/configuracion.json.");return;}
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(texto)}`,"_blank","noopener");
}
