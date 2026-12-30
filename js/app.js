// Inicio de la tienda y conexión de eventos.
let productos=[];
function mostrarMensaje(texto){const el=document.getElementById("mensaje");el.textContent=texto;el.classList.add("visible");setTimeout(()=>el.classList.remove("visible"),2800);}
async function iniciar(){
  productos=await Datos.cargarProductos();
  try{configuracion=await Datos.cargarConfiguracion();}catch(e){console.warn("Se usará la configuración provisional.");}
  document.title=`${configuracion.nombreNegocio} | Tienda de ropa`;
  document.querySelectorAll(".logo").forEach(el=>el.innerHTML=escapar(configuracion.nombreNegocio));
  const enlaceContacto=document.getElementById("enlaceWhatsAppContacto");
  if(enlaceContacto){enlaceContacto.textContent="956 751 531";enlaceContacto.href=`https://wa.me/${String(configuracion.whatsapp).replace(/\D/g,"")}`;}
  renderizarCatalogo();renderizarCarrito();actualizarBotonCuenta();
  actualizarSugerenciasBusqueda();
  document.getElementById("buscar").addEventListener("input",renderizarCatalogo);
  document.getElementById("buscar").addEventListener("keydown",e=>{
    if(e.key==="Enter"){e.preventDefault();document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});setTimeout(enfocarPrimerResultado,220);}
  });
  document.getElementById("filtroCategoria").addEventListener("change",renderizarCatalogo);
  document.getElementById("abrirCarrito").onclick=()=>document.getElementById("panelCarrito").classList.add("abierto");
  document.getElementById("cerrarCarrito").onclick=()=>document.getElementById("panelCarrito").classList.remove("abierto");
  document.getElementById("irNota").onclick=abrirNota;
  document.getElementById("abrirAcceso").onclick=()=>{
    if(sessionStorage.getItem("bella_admin_demo")==="1"){renderizarAdministracion();document.getElementById("panelAdmin").scrollIntoView({behavior:"smooth"});return;}
    if(clienteActual()){renderizarCuentaCliente();document.getElementById("panelCliente").scrollIntoView({behavior:"smooth"});return;}
    document.getElementById("modalAcceso").classList.remove("oculto");mostrarFormulario("login");
  };
  document.querySelectorAll("[data-cerrar]").forEach(b=>b.onclick=()=>document.getElementById(b.dataset.cerrar).classList.add("oculto"));
  document.getElementById("irRegistro").onclick=()=>mostrarFormulario("cliente");
  document.getElementById("volverAcceso2").onclick=()=>mostrarFormulario("login");
  document.getElementById("formLoginUnificado").onsubmit=async e=>{
    e.preventDefault();
    const identificador=document.getElementById("loginIdentificador").value.trim();
    const clave=document.getElementById("loginClave").value;
    if(identificador==="admin"&&clave==="1234"){
      sessionStorage.setItem("bella_admin_demo","1");localStorage.removeItem("bella_sesion_cliente");
      document.getElementById("modalAcceso").classList.add("oculto");actualizarBotonCuenta();renderizarAdministracion();mostrarMensaje("Sesión iniciada.");
      return;
    }
    const telefono=telefonoNormalizado(identificador);
    const cliente=Datos.leerClientes().find(c=>telefonoNormalizado(c.telefono)===telefono);
    if(!cliente){mostrarMensaje("Usuario o contraseña incorrectos.");return;}
    try{
      const hash=await hashContrasena(clave,cliente.sal);
      if(hash!==cliente.passwordHash){mostrarMensaje("Usuario o contraseña incorrectos.");return;}
      localStorage.setItem("bella_sesion_cliente",JSON.stringify({nombres:cliente.nombres,apellidos:cliente.apellidos,telefono:cliente.telefono}));
      sessionStorage.removeItem("bella_admin_demo");cargarCarritoDeCuenta();
      document.getElementById("modalAcceso").classList.add("oculto");actualizarBotonCuenta();renderizarCuentaCliente();mostrarMensaje("Sesión iniciada.");
    }catch(err){mostrarMensaje(err.message||"No se pudo iniciar sesión.");}
  };
  document.getElementById("formRegistro").onsubmit=async e=>{
    e.preventDefault();
    const nombres=document.getElementById("clienteNombres").value.trim(),apellidos=document.getElementById("clienteApellidos").value.trim();
    const telefono=telefonoNormalizado(document.getElementById("clienteTelefono").value);
    const clave=document.getElementById("clienteClave").value,confirmar=document.getElementById("clienteClaveConfirmar").value;
    if(telefono.length<7){mostrarMensaje("Escribe un teléfono válido.");return;}
    if(clave!==confirmar){mostrarMensaje("Las contraseñas no coinciden.");return;}
    const clientes=Datos.leerClientes();
    if(clientes.some(c=>telefonoNormalizado(c.telefono)===telefono)){mostrarMensaje("Ya existe una cuenta con ese teléfono. Inicia sesión.");mostrarFormulario("login");return;}
    try{
      const sal=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random()}`;
      const passwordHash=await hashContrasena(clave,sal);
      const cliente={id:telefono,nombres,apellidos,telefono,sal,passwordHash,fechaRegistro:new Date().toISOString()};
      clientes.push(cliente);Datos.guardarClientes(clientes);
      localStorage.setItem("bella_sesion_cliente",JSON.stringify({nombres,apellidos,telefono}));
      cargarCarritoDeCuenta();document.getElementById("modalAcceso").classList.add("oculto");
      actualizarBotonCuenta();renderizarCuentaCliente();mostrarMensaje("Cuenta creada correctamente.");
    }catch(err){mostrarMensaje(err.message||"No se pudo crear la cuenta.");}
  };
  document.getElementById("formProducto").onsubmit=guardarProductoDesdeFormulario;
  document.getElementById("cancelarEdicion").onclick=limpiarFormularioProducto;
  document.getElementById("cerrarSesion").onclick=cerrarSesion;
  document.getElementById("cerrarSesionCliente").onclick=cerrarSesion;
  document.getElementById("formNota").onsubmit=e=>{
    e.preventDefault();
    const referencia="BELLA-"+Date.now().toString().slice(-8),fecha=new Date().toLocaleString("es-PE");
    const texto=textoNota(document.getElementById("notaNombre").value,document.getElementById("notaTelefono").value,referencia,fecha);
    guardarPedidoLocal(referencia,fecha);
    enviarWhatsApp(texto);
    if(clienteActual())renderizarCuentaCliente();
  };
}
function actualizarBotonCuenta(){
  const boton=document.getElementById("abrirAcceso");
  if(sessionStorage.getItem("bella_admin_demo")==="1")boton.textContent="Administrador";
  else if(clienteActual())boton.textContent="Mi cuenta";
  else boton.textContent="Iniciar sesión";
}
function cerrarSesion(){
  sessionStorage.removeItem("bella_admin_demo");localStorage.removeItem("bella_sesion_cliente");
  document.getElementById("panelAdmin").classList.add("oculto");document.getElementById("panelCliente").classList.add("oculto");
  carrito=JSON.parse(localStorage.getItem("bella_carrito_invitado")||"[]");renderizarCarrito();actualizarBotonCuenta();limpiarFormularioProducto();mostrarMensaje("Sesión cerrada.");
}
async function guardarProductoDesdeFormulario(e){
  e.preventDefault();const id=document.getElementById("productoId").value,existente=productos.find(p=>Number(p.id)===Number(id)),archivo=document.getElementById("productoFoto").files[0];
  let foto=existente?.foto||"imagenes/blusa.svg";
  if(archivo){if(archivo.size>1500000){mostrarMensaje("La imagen debe pesar menos de 1.5 MB.");return;}foto=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(archivo);});}
  const p={id:id?Number(id):Math.max(0,...productos.map(x=>Number(x.id)))+1,nombre:document.getElementById("productoNombre").value.trim(),descripcion:document.getElementById("productoDescripcion").value.trim(),categoria:document.getElementById("productoCategoria").value.trim(),precio:Number(document.getElementById("productoPrecio").value),precioOferta:Number(document.getElementById("productoOferta").value)||null,stock:Number(document.getElementById("productoStock").value),foto};
  if(p.precioOferta!==null&&p.precioOferta>=p.precio){mostrarMensaje("El precio de oferta debe ser menor al precio normal.");return;}
  if(existente)productos=productos.map(x=>Number(x.id)===Number(id)?p:x);else productos.push(p);
  Datos.guardarProductos(productos);limpiarFormularioProducto();renderizarCatalogo();renderizarAdministracion();mostrarMensaje("Producto guardado en este navegador.");
}
iniciar();
