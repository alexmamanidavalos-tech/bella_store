// Funciones de búsqueda, filtros y presentación del catálogo.
function formatoSoles(valor) { return `S/ ${Number(valor).toFixed(2)}`; }
function precioActual(p) { return p.precioOferta && Number(p.precioOferta) > 0 ? Number(p.precioOferta) : Number(p.precio); }
function tarjetaProducto(p) {
  const oferta = p.precioOferta && Number(p.precioOferta) > 0;
  return `<article class="producto" id="producto-${Number(p.id)}">
    ${Number(p.stock)<=0?'<span class="etiqueta agotado">Agotado</span>':oferta?'<span class="etiqueta">Oferta</span>':''}
    <img src="${p.foto}" alt="${escapar(p.nombre)}" onerror="this.src='imagenes/blusa.svg'">
    <div class="producto-info"><h3>${escapar(p.nombre)}</h3><p>${escapar(p.descripcion)}</p>
    <div>${oferta?`<span class="precio-anterior">${formatoSoles(p.precio)}</span>`:''}<span class="precio">${formatoSoles(precioActual(p))}</span></div>
    <p class="stock-publico">${Number(p.stock)>0?`Disponibles: <strong>${Number(p.stock)} prendas</strong>`:'Sin unidades disponibles'}</p>
    <button class="boton boton-oscuro" onclick="agregarAlCarrito(${Number(p.id)})" ${Number(p.stock)<=0?'disabled':''}>${Number(p.stock)<=0?'Sin stock':'Agregar al carrito'}</button></div></article>`;
}
function escapar(texto) { return String(texto ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function normalizarBusqueda(valor) {
  return String(valor ?? "").toLocaleLowerCase("es").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function distanciaEdicion(a, b) {
  if (Math.abs(a.length-b.length)>2) return 3;
  let anterior=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const actual=[i];
    for(let j=1;j<=b.length;j++) actual[j]=Math.min(actual[j-1]+1,anterior[j]+1,anterior[j-1]+(a[i-1]===b[j-1]?0:1));
    anterior=actual;
  }
  return anterior[b.length];
}
function coincidePalabra(consulta,palabra){
  if(!consulta||!palabra)return false;
  if(palabra.includes(consulta)||consulta.includes(palabra))return true;
  return consulta.length>=4&&distanciaEdicion(consulta,palabra)<=Math.min(2,consulta.length>=7?2:1);
}
function puntajeProducto(producto,consulta){
  if(!consulta)return 1;
  const qs=normalizarBusqueda(consulta).split(" ").filter(Boolean);
  const nombre=normalizarBusqueda(producto.nombre),categoria=normalizarBusqueda(producto.categoria);
  const texto=`${nombre} ${categoria} ${normalizarBusqueda(producto.descripcion)}`;
  let score=0;
  for(const q of qs){
    const tokens=texto.split(" ");
    if(tokens.some(t=>t===q))score+=5;
    else if(tokens.some(t=>coincidePalabra(q,t)))score+=3;
    else if(texto.includes(q))score+=2;
    else return 0;
    if(nombre.includes(q))score+=3;
    if(categoria.includes(q))score+=2;
  }
  return score;
}
function actualizarSugerenciasBusqueda(){
  const lista=document.getElementById("opcionesBusqueda");
  if(!lista)return;
  const valores=[...new Set(productos.flatMap(p=>[p.nombre,p.categoria]))].filter(Boolean);
  lista.innerHTML=valores.map(v=>`<option value="${escapar(v)}"></option>`).join("");
}
function renderizarCatalogo(){
  const consulta=document.getElementById("buscar").value.trim();
  const categoria=document.getElementById("filtroCategoria").value;
  const coincidencias=productos.map(p=>({producto:p,puntaje:puntajeProducto(p,consulta)}))
    .filter(x=>x.puntaje>0&&(!categoria||x.producto.categoria===categoria))
    .sort((a,b)=>b.puntaje-a.puntaje);
  const filtrados=coincidencias.map(x=>x.producto);
  document.getElementById("listaProductos").innerHTML=filtrados.map(tarjetaProducto).join("")||
    "<p class='sin-resultados'>No encontramos prendas con esa búsqueda. Prueba con otra palabra o categoría.</p>";
  document.getElementById("listaOfertas").innerHTML=productos.filter(p=>p.precioOferta&&Number(p.precioOferta)>0).map(tarjetaProducto).join("")||"<p>Pronto tendremos ofertas.</p>";
  const estado=document.getElementById("estadoBusqueda");
  if(estado)estado.textContent=consulta?(filtrados.length===1?"Encontramos 1 prenda para tu búsqueda.":`Encontramos ${filtrados.length} prendas para “${consulta}”.`):`Mostrando ${filtrados.length} prendas disponibles en la colección.`;
  const select=document.getElementById("filtroCategoria"),valor=select.value;
  select.innerHTML='<option value="">Todas las categorías</option>'+[...new Set(productos.map(p=>p.categoria))].sort().map(c=>`<option value="${escapar(c)}">${escapar(c)}</option>`).join("");
  select.value=valor;
}
function enfocarPrimerResultado(){
  const primero=document.querySelector("#listaProductos .producto");
  if(primero)primero.scrollIntoView({behavior:"smooth",block:"center"});
}
