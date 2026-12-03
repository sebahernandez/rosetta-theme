# Proposal

## Why

El mapa de la tarjeta "Delivery" en la página de contacto se genera a partir de una búsqueda de texto (`map_address` = "2054, Tucacas, Falcón, Venezuela"). Google resuelve esa búsqueda según la región o IP del visitante, por lo que quien navega con VPN (u otra ubicación) puede ver un punto distinto al local real. La tienda necesita que el mapa y el enlace "Cómo llegar" apunten siempre a la ficha de ROSETTA MARKET en Google Maps, sin importar desde dónde se visite.

## What Changes

- La tarjeta de contacto admite una ubicación fija por coordenadas (latitud, longitud) para el mapa de fondo. Cuando hay coordenadas, el mapa se centra y marca ese punto exacto en lugar de buscar la dirección como texto.
- La tarjeta admite un enlace propio de Google Maps para la acción del mapa ("Cómo llegar"). Cuando está configurado, la tarjeta abre exactamente esa URL.
- Sin coordenadas ni enlace propio, la tarjeta mantiene el comportamiento actual (búsqueda por dirección); no hay cambios para tarjetas existentes.
- La tarjeta "Delivery" de la página de contacto se configura con las coordenadas de ROSETTA MARKET (10.7883439, -68.3245891) y con la URL de la ficha indicada por el comerciante. Este valor es contenido del editor y se carga como excepción de contenido aprobada o desde el editor de temas.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `contact-cards-section`: se añade el requisito del mapa de fondo de la tarjeta con ubicación fija (coordenadas y enlace propio), independiente de la región o VPN del visitante.

## Impact

- Código: `blocks/contact-card.liquid` (dos settings nuevos en el grupo "Mapa", construcción del `src` del iframe y del `href` de la etiqueta del mapa).
- Contenido: `templates/page.contact.json`, tarjeta "Delivery" (requiere aprobación y commit aparte según `theme-content-protection`, o carga desde el editor de temas).
- Sin dependencias nuevas ni API key de Google Maps.
