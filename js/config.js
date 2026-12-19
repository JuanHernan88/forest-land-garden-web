// Datos del vivero. Se cambian aquí y se actualizan en toda la página.
window.VIVERO = {
  nombre: "Forest Land Garden",
  // Número tomado de Google Maps. SUPOSICIÓN: también es el WhatsApp. Confirmar con el dueño.
  telefono: "320 497 4295",
  whatsapp: "573204974295", // formato internacional, sin "+" ni espacios
  direccion: "Vía 43, Mariquita, Tolima",
  horario: "Todos los días, de 7:00 a. m. a 6:30 p. m.",
  instagram: "https://www.instagram.com/forestlandgarden/",
  mapsComoLlegar: "https://www.google.com/maps/dir/?api=1&destination=5.1779715,-74.8935273",
};

// Utilidades compartidas por los demás scripts.
window.FLG = {
  waLink: function (mensaje) {
    return "https://wa.me/" + window.VIVERO.whatsapp + (mensaje ? "?text=" + encodeURIComponent(mensaje) : "");
  },
  normalizar: function (texto) {
    return (texto || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  },
};
