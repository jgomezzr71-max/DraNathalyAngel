/* =========================================================================
   Contenido editable del sitio. Cambia aquí y se actualiza la página.
   ========================================================================= */
window.SITIO = {
  /* WhatsApp: cuando tengas el número en formato internacional (ej. "573001234567"),
     ponlo aquí y todos los botones abrirán el chat con el mensaje ya escrito. */
  whatsappNumero: null,                                // PENDIENTE
  whatsappEnlace: 'https://wa.link/3v43na',

  /* Analítica: ID de Plausible o GA4. Solo se carga si la persona acepta cookies. */
  analitica: { tipo: null, id: null },                 // PENDIENTE

  /* Horario (America/Bogota). 0 = domingo. [apertura, cierre] en horas decimales. */
  horario: { 0: null, 1: [8.5, 17], 2: [8.5, 18], 3: [8.5, 16.5], 4: [8.5, 17], 5: [8.5, 17], 6: [8.5, 13] },

  /* Selector "¿Qué te gustaría resolver?" */
  objetivos: [
    {
      tratamiento: 'Implantes y prótesis fija',
      etiqueta: 'Reemplazo de dientes',
      linea: 'Coronas fijas sobre implantes, integradas a la mordida de toda tu boca.',
      citas: null, duracion: null,                     // PENDIENTE: confirmar con la doctora
      motivo: 'Me falta uno o varios dientes',
      foto: 'img/v5-modelo-1208', w: 1208, h: 736,
      alt: 'Modelo dental con una prótesis gris en las manos de la doctora', pos: '62% 75%'
    },
    {
      tratamiento: 'Rehabilitación oral',
      etiqueta: 'Función y forma',
      linea: 'Recuperamos el largo y la forma de los dientes para que vuelvas a morder bien.',
      citas: null, duracion: null,
      motivo: 'Mis dientes están desgastados o fracturados',
      foto: 'img/v5-caso1-despues-1180', w: 1000, h: 782,
      alt: 'Dientes rehabilitados con forma y largo naturales', pos: '50% 45%'
    },
    {
      tratamiento: 'Estética dental',
      etiqueta: 'Diseño de sonrisa · carillas · resinas',
      linea: 'Forma, color y proporción pensados para tu rostro, con un resultado natural.',
      citas: null, duracion: null,
      motivo: 'No me gusta cómo se ve mi sonrisa',
      foto: 'img/v5-caso3-despues-1180', w: 940, h: 510,
      alt: 'Sonrisa con dientes anteriores armónicos y naturales', pos: '50% 50%'
    },
    {
      tratamiento: 'Prótesis y coronas',
      etiqueta: 'Renovación',
      linea: 'Cambiamos coronas y prótesis antiguas por unas diseñadas para tu mordida.',
      citas: null, duracion: null,
      motivo: 'Mis coronas o prótesis ya no me quedan bien',
      foto: 'img/v5-caso2-despues-1180', w: 1180, h: 580,
      alt: 'Dientes anteriores restaurados con acabado natural', pos: '50% 50%'
    },
    {
      tratamiento: 'Valoración con planificación digital',
      etiqueta: 'Primer paso',
      linea: 'Revisamos tu boca, escuchamos lo que quieres y diseñamos tu plan en digital.',
      citas: null, duracion: null,
      motivo: 'Quiero una valoración general',
      foto: 'img/v5-sala-atencion-834', w: 820, h: 1400,
      alt: 'Sala de atención con ventanal hacia las montañas de Medellín', pos: '50% 45%'
    }
  ],

  /* Casos de Resultados (fotos limpias, separadas antes/después) */
  casos: [
    { nombre: 'Reanatomización con resinas', base: 'v5-caso1', w: 1000, h: 782 },
    { nombre: 'Armonía del sector anterior', base: 'v5-caso2', w: 1180, h: 580, pendiente: 'nombre por confirmar' },
    { nombre: 'Sonrisa natural', base: 'v5-caso3', w: 940, h: 510, pendiente: 'nombre por confirmar' }
  ]
};
