// Configuración principal del sitio para hacerlo open-source y personalizable

export const SITE_CONFIG = {
  // Nombre principal que aparecerá en el Header y como título de la página
  appName: "Avisos Ciudadanos",
  
  // Título secundario o eslogan
  appSlogan: "Zacatecas",

  // Colores principales de la aplicación (Clases de Tailwind CSS)
  // Puedes cambiar "blue" por "red", "green", "purple", etc. 
  // O usar tus propios colores personalizados agregados en tailwind.config.js
  colors: {
    primaryBg: "bg-blue-900",       // Fondo principal (botones, headers)
    primaryText: "text-blue-900",   // Texto principal destacado
    primaryHoverBg: "hover:bg-blue-800", // Efecto hover principal
  },

  // Controla si cualquier persona puede escribir noticias (false) 
  // o si se requiere iniciar sesión y estar aprobado (true)
  requireLoginToWrite: true
};
