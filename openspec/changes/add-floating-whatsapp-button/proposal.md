# Proposal

## Why

WhatsApp es el canal de contacto principal de Rosetta ("la vía más rápida para pedidos y pagos"), pero hoy solo aparece en páginas concretas (contacto, seguimiento de pedido, nosotros). Un cliente que duda en una ficha de producto o en el carrito tiene que salir a buscar el número. Un botón flotante, siempre visible en desktop y móvil, reduce esa fricción como lo hacen las tiendas líderes y los plugins profesionales de chat.

## What Changes

- Nuevo botón flotante de WhatsApp fijo en la esquina inferior de todas las páginas de la tienda, en desktop y móvil.
- Al pulsarlo se abre una conversación de WhatsApp (`wa.me`) con el número de contacto de Rosetta, `+58 424 794 1114` (el mismo que ya usan la página de contacto y la de seguimiento de pedido), y un mensaje inicial prellenado.
- Diseño de nivel profesional: botón circular con el glifo oficial de WhatsApp, sombra en capas, animación de "pulso" sutil, indicador de disponibilidad y una burbuja de saludo ("¿Necesitas ayuda? Escríbenos") que aparece tras unos segundos y se puede cerrar. Respeta `prefers-reduced-motion`, el área segura de iOS y la accesibilidad por teclado.
- Nuevo grupo "WhatsApp flotante" en la configuración global del tema (editor de temas → Configuración del tema) para activar/desactivar el botón y editar número, mensaje, texto del saludo, posición (derecha/izquierda) y visibilidad por dispositivo.
- El botón no compite con la interfaz: queda por debajo del carrito lateral, menús y modales (p. ej. el popup de descuento) y no tapa contenido en móvil.

Nota: no es una sección de página, sino un elemento global de layout; la "Norma de secciones" (contenedor de bloques) no aplica. Toda su configuración vive en los ajustes globales del tema, sin contenido hardcodeado.

## Capabilities

### New Capabilities
- `floating-whatsapp-button`: botón flotante global de contacto por WhatsApp — visibilidad por página y dispositivo, destino del enlace, burbuja de saludo, accesibilidad, convivencia con otros elementos superpuestos y configuración desde los ajustes del tema.

### Modified Capabilities
<!-- Ninguna: no cambian requisitos de capacidades existentes. -->

## Impact

- **Código nuevo**: `snippets/whatsapp-float.liquid` (marcado + estilos) y `assets/whatsapp-float.js` (burbuja de saludo y su cierre).
- **Código modificado**: `layout/theme.liquid` (render del snippet tras `footer-group`) y `config/settings_schema.json` (nuevo grupo de ajustes con valores por defecto).
- **Contenido**: no se tocan `templates/*.json`, `sections/*-group.json` ni `config/settings_data.json`; los valores por defecto del schema aplican hasta que el comerciante guarde la configuración (ver spec `theme-content-protection`).
- **Dependencias**: ninguna nueva; sin apps ni scripts de terceros.
- **Rendimiento**: SVG inline y un script `defer` pequeño; sin peticiones externas hasta que el usuario pulsa el botón.
