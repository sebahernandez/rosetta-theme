# Design

## Context

`blocks/contact-card.liquid` (theme block de la sección de tarjetas de contacto) muestra el mapa solo si `map_address` no está vacío, y construye:

- iframe: `https://maps.google.com/maps?q={{ map_address | url_encode }}&z={{ map_zoom }}&hl=es&output=embed`
- etiqueta "Cómo llegar": `https://www.google.com/maps/search/?api=1&query={{ map_address | url_encode }}`

Ambas son búsquedas de texto que Google geocodifica con sesgo por región/IP del visitante; ahí nace la diferencia con VPN (ver proposal.md - Why). La URL de ficha que dio el comerciante incluye las coordenadas del local en el tramo `!3d10.7888415!4d-68.3245884` (el par `!3d/!4d` anterior es el centro del pueblo de Tucacas, no del local).

No se crean bloques ni secciones nuevas: solo se amplía el theme block existente. `max_blocks` (12) y el comportamiento responsive de la sección no cambian.

## Goals / Non-Goals

**Goals:**
- Mapa y acción deterministas cuando hay coordenadas y/o URL propia.
- Retrocompatibilidad total para tarjetas que solo usan `map_address`.

**Non-Goals:**
- Usar la Maps Embed API con API key o `place_id` (requiere clave y facturación en Google Cloud).
- Mostrar la tarjeta de ficha de Google (nombre, reseñas) dentro del iframe; el embed muestra un marcador en el punto.
- Extraer coordenadas automáticamente de la URL pegada.

## Decisions

### D1. Dos settings nuevos en el grupo "Mapa"

| id | tipo | label | info |
|----|------|-------|------|
| `map_coordinates` | `text` | Coordenadas del mapa | "Latitud y longitud, p. ej. 10.7888415,-68.3245884. Fijan el punto exacto del mapa para todos los visitantes (también con VPN). Si quedan vacías, se usa la dirección." |
| `map_link_url` | `url` | Enlace de "Cómo llegar" | "URL de Google Maps que se abre al pulsar el mapa. Si queda vacío, se genera desde las coordenadas o la dirección." |

Se ubican tras `map_address`. Sin `default`: el contenido no se hardcodea en el Liquid ni en el schema.

### D2. Coordenadas en `q=` del embed actual

Con coordenadas normalizadas (`strip` + `remove: ' '`) el iframe usa `https://maps.google.com/maps?q=<lat>,<lng>&z=<zoom>&hl=es&output=embed`. Un par numérico no pasa por geocodificación, así que el punto es idéntico en cualquier región.

- Alternativa: Maps Embed API (`/maps/embed/v1/place?key=...&q=place_id:...`). Mostraría la ficha, pero exige API key expuesta en el HTML y cuenta de facturación. Descartada por costo/operación.
- Alternativa: `?cid=9695300769575682619&output=embed` (CID decimal del `0x868ca0ae9921423b` de la URL). Formato no documentado y de comportamiento variable en embeds. Descartada.

### D3. Coordenadas explícitas en lugar de parsear la URL

Se pide un setting de coordenadas separado del enlace. Parsear `!3d/!4d` en Liquid es frágil: hay varios pares en la URL, los enlaces cortos (`maps.app.goo.gl`) no traen coordenadas y Google puede cambiar el formato. El costo es un campo más para el comerciante.

### D4. Prioridad del enlace

`map_link_url` > `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>` > búsqueda por `map_address` (actual). El enlace sigue con `target="_blank" rel="noopener"`.

### D5. Condición de render del mapa

El mapa se muestra si hay `map_address` **o** coordenadas válidas. Coordenadas válidas = contienen exactamente una coma y ambos lados no vacíos tras normalizar; si no son válidas se ignoran y se cae a `map_address`. La etiqueta sigue con `map_label | default: map_address`; si ambos están vacíos se usa `map_cta` como texto principal para no dejar la etiqueta vacía.

## Risks / Trade-offs

- [El embed con coordenadas muestra un marcador genérico, no el nombre "ROSETTA MARKET"] → La etiqueta superpuesta ya muestra `map_label`/dirección y el enlace abre la ficha real.
- [La URL dada lleva parámetros de seguimiento (`entry`, `g_ep`) que Google puede invalidar] → El enlace sigue resolviendo a la ficha por el `data=` con el id del lugar; si algún día falla, el comerciante la reemplaza desde el editor sin tocar código.
- [Coordenadas mal escritas (p. ej. invertidas) llevan el mapa a otro lugar] → El texto de ayuda muestra el orden latitud,longitud con ejemplo; verificación manual en la tarea de contenido.

## Migration Plan

1. Subir el código del bloque (solo `blocks/contact-card.liquid`).
2. Configurar la tarjeta "Delivery": desde el editor de temas, o como excepción de contenido aprobada en `templates/page.contact.json` con commit aparte (`theme-content-protection`).
3. Rollback: vaciar los dos settings devuelve el comportamiento anterior sin revertir código.
