# Agricultorreo

Mapa bilingüe y map-first de fincas visitables en Puerto Rico. Descubre agricultores grandes y pequeños, compra directo, vive experiencias en la finca y arma rutas estilo chinchorreo que se abren en Google Maps.

## Qué incluye

- Vista de mapa a pantalla completa con lista de fincas al lado
- Español e inglés, con el idioma guardado en el teléfono
- Modo claro y oscuro, con mapa de día y mapa nocturno
- Rutas inteligentes, sugerencias en el camino y optimización sin cruces
- Barra de experiencias y cosechas: animales, carreta, tours, cosecha, jardines, almuerzo, talleres, café, cacao, quesos, miel y cajas
- Filtros de región, tipo, tamaño, orgánico, hidropónico, apto para niños y cerca de San Juan
- Tiempo estimado de manejo desde San Juan en cada finca
- Fincas reales con el conteo tomado del catálogo, contacto directo, favoritas, Cerca de mí y lista de compra del chinchorreo
- Estadías nocturnas en finca, villas pesqueras y pescaderías verificadas, búsqueda por pueblo o región, y búsqueda de productos como cebollas y pimientos
- Instalable como app en la pantalla de inicio
- Fotos de finca con carga diferida y respaldo visual si la imagen no carga
- Pasaporte de Agricultorreo con check-in, sellos, insignias y postal PNG para compartir
- Arma mi Día: itinerario hora por hora con manejo estimado y enlace a Google Maps
- Servidor con API persistente, fincas de la comunidad y tablero En Vivo de Cosecha de Hoy
- Rediseño editorial con fotos únicas, Fin de Semana, Reto de los 78 Pueblos y postales 9:16
- `GET /api/health`, `GET/POST /api/events` y modo estático con respaldo en `localStorage`

## Cómo correrla

```bash
npm install
npm run dev
```

`npm run dev` levanta Vite y la API. Abre la dirección local que muestre Vite.

```bash
npm run build
npm start
```

`npm start` escucha en `0.0.0.0` y `PORT` (por defecto 4173), y sirve la app completa más la API. Si abres solo los archivos estáticos, la app sigue funcionando con `localStorage`.

Los datos de las fincas viven en `src/data/fincas.json`. Las experiencias se derivan del texto verificado de cada finca.
