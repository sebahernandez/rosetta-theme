# Proposal

## Why

El enlace "Seguir mi pedido" del encabezado lleva a `/pages/orden-de-seguimiento`, que hoy usa la plantilla genérica `page` y solo muestra el título "Orden de seguimiento" sin contenido. El cliente que busca su pedido llega a una página vacía, sin saber cómo consultar el estado ni a quién acudir, lo que resta confianza y genera consultas repetidas por los canales de atención.

## What Changes

- Nueva sección propia `seguimiento-pedido` (contenedor de bloques configurables) con identidad visual de Rosetta Market que explica cómo seguir un pedido:
  - Encabezado con etiqueta, título (H1) y texto introductorio profesional.
  - Botones de acción: "Ir a Mi cuenta" (login propio de Rosetta Market) y contacto por WhatsApp u otro enlace.
  - Pasos para seguir el pedido (correo de confirmación → Mi cuenta → estado del pedido).
  - Estados del pedido en línea de tiempo (recibido, en preparación, en camino, entregado).
  - Preguntas frecuentes en acordeón sobre entrega y seguimiento.
  - Tarjeta de ayuda final con canal de contacto.
- Nueva plantilla de página `page.orden-de-seguimiento` que usa la sección. Es un archivo de contenido (`templates/*.json`): se crea solo con aprobación explícita y en un commit separado del código (excepción del spec `theme-content-protection`).
- Paso manual en el administrador de Shopify: asignar la plantilla `orden-de-seguimiento` a la página "Orden de seguimiento".
- Fuera de alcance: consulta real del estado de un pedido por número o correo (requiere un endpoint de backend que no existe hoy).

## Capabilities

### New Capabilities

- `seguimiento-pedido-section`: sección informativa de seguimiento de pedidos compuesta por bloques editables (etiqueta, título, texto, botón, paso, estado, pregunta y tarjeta de ayuda).

### Modified Capabilities

- `content-pages`: se agrega el requisito de una página de seguimiento de pedidos con plantilla propia, en lugar de la página genérica vacía.

## Impact

- Código nuevo: `sections/seguimiento-pedido.liquid` (Liquid, CSS en `{% stylesheet %}` y schema en español). Reutiliza `snippets/login-url.liquid` para el destino "Mi cuenta".
- Contenido nuevo (excepción aprobada, commit aparte): `templates/page.orden-de-seguimiento.json`.
- Sin cambios en `sections/header.liquid`: el enlace "Seguir mi pedido" ya apunta a `pages['orden-de-seguimiento']`.
- Sin dependencias nuevas, sin JavaScript propio (el acordeón usa `<details>`/`<summary>`).
