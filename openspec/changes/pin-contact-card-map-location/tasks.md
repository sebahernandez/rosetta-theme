# Tasks

## 1. Preparación

- [x] 1.1 Ejecutar `git pull origin develop` en `develop` y verificar que el árbol de trabajo queda limpio (`git status`)

## 2. Bloque "Tarjeta de contacto"

- [x] 2.1 Añadir al schema de `blocks/contact-card.liquid`, tras `map_address`, los settings `map_coordinates` (`text`) y `map_link_url` (`url`) con labels e info de design.md D1, sin `default`; verificar con `shopify theme check` que el schema es válido
- [x] 2.2 En el bloque `liquid`, normalizar `map_coordinates` (`strip` + `remove: ' '`) y validarlas (una coma, ambos lados no vacíos) según D5; calcular `has_map` = dirección o coordenadas válidas y usarlo en la clase `contact-card--map`, las variables de alto y el render del mapa; verificar que una tarjeta sin dirección ni coordenadas no muestra mapa
- [x] 2.3 Construir el `src` del iframe con `q=<lat>,<lng>` cuando hay coordenadas válidas y mantener `q=<map_address | url_encode>` en caso contrario (D2); verificar en `shopify theme dev` que con coordenadas el marcador cae en el local de ROSETTA MARKET en Tucacas
- [x] 2.4 Construir el `href` de la etiqueta del mapa con la prioridad de D4 (`map_link_url` > coordenadas > dirección), con `escape` sobre la URL propia y `target="_blank" rel="noopener"`; verificar los tres casos en `shopify theme dev`
- [x] 2.5 Ajustar el texto de la etiqueta para que, sin `map_label` ni `map_address`, muestre `map_cta` y no quede vacía (D5); verificar con una tarjeta de solo coordenadas
- [ ] 2.6 Verificar en el editor de temas que en una tarjeta se pueden configurar, cambiar y vaciar las coordenadas y el enlace, y que vaciar ambos devuelve el comportamiento anterior; verificar también que añadir, reordenar y eliminar tarjetas sigue funcionando
- [ ] 2.7 Verificar el comportamiento con VPN: abrir la página de contacto con VPN de otro país (o en ventana privada con otra región) y comprobar que el mapa y "Cómo llegar" muestran ROSETTA MARKET en Tucacas
- [x] 2.8 Ejecutar `shopify theme check` sin errores nuevos en `blocks/contact-card.liquid`

## 3. Contenido de la tarjeta "Delivery" (excepción aprobada)

- [x] 3.1 Pedir aprobación al usuario para configurar la tarjeta "Delivery" de `templates/page.contact.json` (o hacerlo desde el editor de temas y luego `git pull origin develop`); verificar que hay aprobación explícita antes de editar el archivo
- [x] 3.2 Con aprobación, añadir solo `map_coordinates: "10.7883439,-68.3245891"` y `map_link_url` con la URL de la ficha de ROSETTA MARKET dada por el comerciante; verificar con `git diff templates/page.contact.json` que solo cambian esas dos claves de esa tarjeta

## 4. Entrega

- [x] 4.1 Antes del commit de código, verificar con `git diff --name-only` que no hay archivos de contenido (`templates/*.json`, `sections/*-group.json`, `config/settings_data.json`) en el commit
- [x] 4.2 Hacer commit del código (`blocks/contact-card.liquid`) junto con `openspec/changes/pin-contact-card-map-location/`, y en commit aparte el contenido de 3.2 si fue aprobado; verificar con `git log --stat` la separación
- [x] 4.3 Hacer push a `origin/develop` y verificar con `git status` que `develop` está sincronizada con `origin/develop`
