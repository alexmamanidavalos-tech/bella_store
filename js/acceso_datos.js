// Acceso centralizado a los archivos JSON y al almacenamiento local.
const Datos = {
  async cargarProductos() {
    try {
      const respuesta = await fetch("datos/productos.json");
      if (!respuesta.ok) throw new Error("No se pudo leer productos.json");
      const base = await respuesta.json();
      const guardados = JSON.parse(localStorage.getItem("bella_productos") || "null");
      return Array.isArray(guardados) ? guardados : base;
    } catch (error) {
      console.error(error);
      return JSON.parse(localStorage.getItem("bella_productos") || "[]");
    }
  },
  async cargarConfiguracion() {
    const respuesta = await fetch("datos/configuracion.json");
    return respuesta.json();
  },
  guardarProductos(productos) { localStorage.setItem("bella_productos", JSON.stringify(productos)); },
  leerClientes() { return JSON.parse(localStorage.getItem("bella_clientes") || "[]"); },
  guardarClientes(clientes) { localStorage.setItem("bella_clientes", JSON.stringify(clientes)); }
};
