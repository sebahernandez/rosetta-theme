# Design

## Context

- `/pages/orden-de-seguimiento` usa hoy `templates/page.json` (sección `main-page`) y su cuerpo en el administrador está vacío: solo se ve el título.
- `sections/header.liquid:384` ya enlaza "Seguir mi pedido" a `pages['orden-de-seguimiento'].url`; no hace falta tocar el encabezado.
- Las cuentas de cliente viven fuera de Shopify (`admin.rosettamarketgroup.com/mi-cuenta`). `snippets/login-url.liquid` entrega esa URL desde el ajuste `settings.login_url`, con un valor por defecto.
- Las secciones propias recientes (`pasos-nosotros`, `contact-rosetta`, `contact-cards`) siguen un patrón: CSS en `{% stylesheet %}` con variables de prefijo propio, ajustes por bloque, schema en español y la paleta de Rosetta (`#a3157c` / `#ff4fd0` como acento, `#1a1a1a` para texto, `#5c5550` / `#6b645e` para texto secundario, `#faf7f2` y `#e8e1d9` para fondos y bordes, Poppins como fuente).
- `templates/*.json` es contenido del editor (spec `theme-content-protection`): crear la plantilla nueva requiere aprobación y un commit separado.

## Goals / Non-Goals

**Goals:**
- Una sola sección `seguimiento-pedido` que cubra todo el contenido de la página, con bloques reordenables y un preset que deje la página lista sin cargar nada más.
- Página con aspecto profesional y coherente con la marca, accesible (H1 único, acordeón operable por teclado) y responsive desde 320 px.

**Non-Goals:**
- Consultar pedidos reales por número o correo (no existe un endpoint).
- JavaScript propio.
- Cambiar `templates/page.json`, `main-page` o el encabezado.

## Decisions

### D1. Bloques de sección (`blocks` en el schema), no theme blocks en `blocks/`

Se usan bloques locales de la sección, porque así el Liquid puede recorrer `section.blocks` y comparar el tipo del bloque anterior y el siguiente para agrupar. Con `{% content_for 'blocks' %}` la sección no controla el marcado entre bloques, y la agrupación (fila de botones, cuadrícula de pasos, línea de tiempo, acordeón) quedaría imposible sin wrappers frágiles en CSS.
- Alternativa descartada: theme blocks contenedores ("grupo de pasos" con hijos). Agrega un nivel de anidación que vuelve más torpe la edición para el comerciante.

### D2. Agrupación de bloques consecutivos por tipo

En el bucle de `section.blocks`, para los tipos agrupables (`boton`, `paso`, `estado`, `pregunta`) se abre el contenedor del grupo cuando el bloque anterior es de otro tipo y se cierra cuando el siguiente es de otro tipo. Los pasos y estados se numeran con un contador que se reinicia en cada grupo. Los tipos no agrupables se renderizan sueltos.

| Tipo | Contenedor del grupo | Móvil (< 750 px) | ≥ 750 px |
|------|----------------------|------------------|----------|
| `boton` | `.sp__buttons` (flex, wrap) | botones a ancho completo | fila con alineación configurable |
| `paso` | `<ol class="sp__steps">` | 1 columna | `repeat(auto-fit, minmax(220px, 1fr))` |
| `estado` | `<ol class="sp__timeline">` | vertical, línea a la izquierda | horizontal, línea entre puntos |
| `pregunta` | `.sp__faq` | lista de `<details>` | igual, ancho máximo de lectura |

### D3. Tipos de bloque y settings

`max_blocks: 30`. Los bloques sueltos (etiqueta, título, texto, ayuda) tienen `espacio_inferior` (range 0–64 px); los grupos usan la separación `espacio_grupos` de la sección. `alineacion` (izquierda/centro) va en etiqueta, título, texto y botón (la fila toma la del primer botón). Los textos van en settings, nunca en el Liquid. Los íconos SVG integrados viven en `snippets/seguimiento-pedido-icon.liquid`, compartido por botón, paso y ayuda.

| Tipo | Settings |
|------|----------|
| `etiqueta` | `texto` (text), `color_texto`, `color_fondo` (pill), `tamano` (range) |
| `titulo` | `texto` (text), `acento` (text, se pinta con el color de acento), `nivel` (h1/h2, por defecto h1), `fuente` (font_picker, `poppins_n6`), `tamano_movil`, `tamano_escritorio`, `color`, `color_acento` |
| `texto` | `contenido` (richtext), `tamano`, `color`, `ancho_maximo` (range px) |
| `boton` | `etiqueta` (text), `destino` (select: `mi_cuenta` / `personalizado`), `enlace` (url), `nueva_pestana` (checkbox), `estilo` (select: `primario` / `secundario`), `icono` (select: ninguno / usuario / whatsapp / correo), colores de fondo, texto y borde |
| `paso` | `icono` (select de íconos SVG integrados: correo / usuario / paquete / camion / check), `titulo`, `descripcion` (richtext), colores de número, ícono, título, texto, fondo y borde de la tarjeta |
| `estado` | `titulo`, `descripcion` (text), `color_punto`, `color_titulo`, `color_texto` |
| `pregunta` | `pregunta` (text), `respuesta` (richtext), colores de texto, fondo y borde |
| `ayuda` | `icono` (ninguno / chat / whatsapp / correo), `titulo`, `texto` (richtext), `etiqueta_enlace`, `enlace` (url), colores de fondo, título, texto y enlace |

Settings de sección (solo contenedor): `color_fondo` (`#faf7f2`), `fuente_base` (font_picker, `poppins_n4`, heredada por todos los bloques salvo el título), `ancho_maximo` (range 640–1440, por defecto 1080), `espaciado_superior/inferior` móvil y escritorio, `relleno_lateral` móvil y escritorio, `espacio_grupos` (separación vertical entre grupos).

Cada `range` cumple la regla de Shopify: al menos 3 pasos y un valor por defecto que cae en un paso.

### D4. Destino "Mi cuenta" vía `login-url`

`boton` con `destino: mi_cuenta` captura `{% render 'login-url' %}` como href, así reusa la URL configurada en el theme. El `url` de Shopify no acepta URLs externas por defecto en el schema, así que esta es la única forma de que el preset funcione sin configuración. Un botón `personalizado` sin `enlace` no se renderiza.

### D5. Acordeón nativo con `<details>`/`<summary>`

El acordeón usa `<details>`/`<summary>`: operable por teclado, sin JS y accesible por defecto. El chevron rota con `details[open]`. No se fuerza que solo haya un ítem abierto a la vez.

### D6. Preset con contenido profesional

El preset carga: etiqueta "Seguimiento de pedidos"; título "Sigue tu pedido" + acento "paso a paso" (H1); texto introductorio ("En Rosetta Market te acompañamos desde que confirmas tu compra hasta que el pedido llega a tu puerta. Así puedes conocer su estado en todo momento."); botones "Ir a Mi cuenta" (primario, `mi_cuenta`) y "Escríbenos por WhatsApp" (secundario, enlace vacío para cargar en el editor); pasos "Revisa tu correo", "Ingresa a Mi cuenta" y "Consulta el estado"; estados "Pedido recibido", "En preparación", "En camino" y "Entregado"; preguntas "¿Cuánto tarda en llegar mi pedido?", "¿No recibiste el correo de confirmación?" y "¿Puedo modificar o cancelar mi pedido?"; tarjeta de ayuda "¿Necesitas ayuda con tu pedido?" que enlaza a la página de contacto (`/pages/contacto`).
Las respuestas no prometen plazos concretos: remiten a la zona de entrega y a atención al cliente, y el comerciante ajusta los datos reales en el editor.

### D7. Plantilla `page.orden-de-seguimiento.json` con excepción aprobada

Se crea `templates/page.orden-de-seguimiento.json` con una sola sección `seguimiento-pedido` y los mismos bloques del preset. Se omite `main-page`, porque el H1 lo pone el bloque título y el cuerpo de la página está vacío. Como es un archivo de contenido nuevo (no sobrescribe nada del comerciante), se pide aprobación antes de crearlo y se commitea aparte del código. Luego, en el administrador de Shopify, se asigna la plantilla a la página.
- Alternativa descartada: `templates/page.orden-de-seguimiento.liquid` con `{% section %}` estático. Evita el JSON, pero guarda los settings en `settings_data.json` (también contenido) y no deja añadir más secciones a la página desde el editor.

## Risks / Trade-offs

- [El comerciante olvida asignar la plantilla en el administrador] → la página sigue vacía. Mitigación: tarea explícita de asignación y verificación en la URL pública.
- [El botón de WhatsApp queda sin enlace] → no se muestra (spec). Mitigación: tarea de cargar el mismo `wa.me` de la página de contacto en el editor.
- [Respuestas de FAQ genéricas] → pueden no reflejar tiempos reales. Mitigación: textos neutros y revisión del contenido por el comerciante.
- [Agrupación por adyacencia] → si el comerciante intercala bloques, los grupos se parten. Es el comportamiento esperado y está descrito en el spec.

## Migration Plan

1. Push del código (`sections/seguimiento-pedido.liquid`) a `develop` y al theme.
2. Con aprobación, commit aparte de `templates/page.orden-de-seguimiento.json`.
3. En el administrador: Tienda online → Páginas → "Orden de seguimiento" → Plantilla `orden-de-seguimiento`.
4. Rollback: volver a asignar la plantilla `page` por defecto. No hay datos que migrar.
