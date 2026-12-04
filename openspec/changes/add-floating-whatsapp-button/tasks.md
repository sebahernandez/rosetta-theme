# Tasks

## 1. Preparación

- [x] 1.1 Ejecutar `git pull origin develop` sobre la rama `develop` y verificar con `git status` que el árbol está limpio y al día

## 2. Ajustes del tema

- [x] 2.1 Añadir a `config/settings_schema.json`, tras el grupo "Inicio de sesión", el grupo "WhatsApp flotante" con los settings de la tabla de design.md (`whatsapp_activo`, `whatsapp_numero`, `whatsapp_mensaje`, `whatsapp_saludo`, `whatsapp_etiqueta`, `whatsapp_posicion`, `whatsapp_mostrar_desktop`, `whatsapp_mostrar_movil`, `whatsapp_retraso_saludo`), sus defaults e `info` (formato del número e independencia respecto a la página de contacto); verificar que el JSON es válido y que el grupo aparece en Configuración del tema con `shopify theme dev`

## 3. Snippet del botón

- [x] 3.1 Crear `snippets/whatsapp-float.liquid` con la salida temprana (desactivado, sin dispositivos visibles o número con menos de 7 dígitos) y la normalización del número igual que `blocks/contact-card.liquid`; verificar que "+58 04247 941114" y "+58 424 794 1114" generan `https://wa.me/584247941114` y que con número vacío no se emite marcado
- [x] 3.2 Construir el enlace `wa.me` con `?text=` y `url_encode` del mensaje (omitido si está vacío) y el marcado de design.md: botón `<a>` con glifo SVG oficial, pulso, punto de estado, etiqueta y nombre accesible; burbuja con enlace y botón de cerrar solo si hay saludo; verificar en el HTML renderizado `target="_blank"`, `rel="noopener"` y el `aria-label`
- [x] 3.3 Añadir el `<style>` acotado al componente: tamaños 60/56 px, sombras, entrada con rebote, pulso de 3 ciclos, hover con etiqueta en píldora, burbuja con cola, `:focus-visible`, `prefers-reduced-motion`, `@media print`, `env(safe-area-inset-bottom)`, modificadores de posición y de dispositivo (breakpoint 750 px), `z-index: 90` y ocultación con `body.overflow-hidden`, `.overflow-hidden-mobile` y `.overflow-hidden-tablet`; verificar visualmente en desktop y en vista móvil
- [x] 3.4 Renderizar el snippet en `layout/theme.liquid` justo después de `{% sections 'footer-group' %}` y antes del bloque de `discount-popup`; verificar que el botón aparece en portada, colección, producto, carrito y una página de contenido

## 4. Burbuja de saludo

- [x] 4.1 Crear `assets/whatsapp-float.js` (vanilla, `defer`) que muestra la burbuja tras `data-delay` segundos salvo que exista `sessionStorage['rosetta:wa-bubble-dismissed']`, y que al cerrar la oculta y guarda la clave, con todo acceso a `sessionStorage` en `try/catch`; cargarlo desde el snippet solo si hay saludo y verificar que la burbuja aparece a los 4 s, que tras cerrarla no reaparece al navegar en la misma sesión y que funciona en ventana privada

## 5. Verificación

- [x] 5.1 Ejecutar `shopify theme check` y verificar que no hay errores nuevos en `snippets/whatsapp-float.liquid`, `layout/theme.liquid` ni `config/settings_schema.json`
- [ ] 5.2 Prueba manual en el editor de temas (Configuración del tema → "WhatsApp flotante"): desactivar el botón, cambiar número, mensaje, saludo (incluido vacío), etiqueta, posición izquierda/derecha, retraso y visibilidad por dispositivo; verificar que cada cambio se refleja en la vista previa según los escenarios del spec
- [ ] 5.3 Prueba funcional en desktop y móvil real o emulado: el botón abre la conversación con +58 424 794 1114 y el mensaje prellenado (pestaña nueva en desktop, app en móvil); queda sobre la barra de inicio de iOS; se oculta con el carrito lateral, el menú móvil y la búsqueda abiertos; el popup de descuento queda por encima; no tapa controles en ficha de producto ni carrito
- [ ] 5.4 Prueba de accesibilidad: recorrer con Tab (foco visible en botón y cerrar de la burbuja, activación con Enter), revisar el nombre accesible con VoiceOver y comprobar que con "reducir movimiento" activado no hay animaciones

## 6. Entrega

- [x] 6.1 Verificar con `git diff --name-only` que solo cambian `config/settings_schema.json`, `layout/theme.liquid`, `snippets/whatsapp-float.liquid` y `assets/whatsapp-float.js`, sin `templates/*.json`, `sections/*-group.json` ni `config/settings_data.json` (si hiciera falta tocarlos, pedir aprobación y commitear aparte)
- [x] 6.2 Commitear con un mensaje convencional (`feat(whatsapp-float): …`) y hacer push a `develop`; verificar con `git log origin/develop -1` que el commit está en remoto

## Workflow follow-up

- Abrir PR `develop` → `theme-develop` cuando se quiera publicar en producción.
- Archivar el change tras la verificación (`/opsx:archive`).
