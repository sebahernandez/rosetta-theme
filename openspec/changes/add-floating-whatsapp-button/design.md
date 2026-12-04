# Design

## Context

- Ver `proposal.md` (Why) y `specs/floating-whatsapp-button/spec.md` (requisitos).
- El número de WhatsApp de Rosetta ya existe como contenido del editor: `templates/page.contact.json` lo guarda como "+58 04247 941114" y `templates/page.orden-de-seguimiento.json` como `wa.me/584247941114`. Es contenido de páginas concretas, no un ajuste global reutilizable, así que el botón necesita su propio ajuste (con ese número como valor por defecto).
- `blocks/contact-card.liquid` ya normaliza números a `wa.me/<dígitos>` (filtra dígitos y quita el `0` troncal de `580…`). Es el patrón a replicar.
- `layout/theme.liquid` ya renderiza elementos globales tras `{% sections 'footer-group' %}` (p. ej. `discount-popup`, que se carga solo en la portada). El popup es un `<dialog>` modal: vive en la top layer y queda por encima de cualquier `z-index`.
- Capas existentes: el carrito lateral usa `z-index: 1000` (`assets/component-cart-drawer.css`); el menú móvil vive dentro del header con `z-index` bajos (2–3). `assets/global.js` añade `overflow-hidden`, `overflow-hidden-mobile` u `overflow-hidden-tablet` a `<body>` al abrir carrito, menú y búsqueda.
- `config/settings_schema.json` ya tiene un grupo propio escrito en español ("Inicio de sesión"), precedente para un grupo nuevo sin claves de locales.

## Goals / Non-Goals

**Goals:**
- Un único componente global, sin dependencias de terceros, con coste de carga mínimo (SVG inline + CSS crítico en el snippet + JS `defer` de ~1 KB).
- Configuración completa desde Configuración del tema, sin contenido hardcodeado en el Liquid.
- Cero cambios en archivos de contenido del editor.

**Non-Goals:**
- Ventana de chat intermedia tipo "widget" con varios agentes, horarios de atención o formulario previo.
- Visibilidad por plantilla (excluir páginas concretas) — se puede añadir más adelante sin cambiar el enfoque.
- Analítica personalizada del clic (eventos de Shopify/GA). Fuera de alcance de este change.
- Sincronizar automáticamente el número con la tarjeta de contacto (son contenidos independientes).

## Decisions

### 1. Ajustes globales del tema en lugar de sección o app embed

Grupo nuevo "WhatsApp flotante" en `config/settings_schema.json`, colocado tras "Inicio de sesión". El snippet lee `settings.*`.

- **Alternativa A — sección en `footer-group`**: haría el botón editable en el canvas, pero aparece como "sección" en el pie, obliga a aplicar la Norma de secciones a algo que no es contenido de página y el comerciante podría eliminarla por error.
- **Alternativa B — app embed block**: es el mecanismo de apps, no de themes; no aplica sin una app.
- **Elegida**: ajustes globales. Es configuración de sitio (como el logo o las redes sociales), un único punto de edición, y no toca `footer-group.json`.

Settings (ids en español, convención de código propio):

| id | tipo | default | notas |
|---|---|---|---|
| `whatsapp_activo` | checkbox | `true` | interruptor general |
| `whatsapp_numero` | text | `+58 424 794 1114` | info: formato internacional; se normaliza |
| `whatsapp_mensaje` | textarea | `Hola Rosetta, quiero hacer una consulta.` | se codifica con `url_encode` |
| `whatsapp_saludo` | text | `¿Necesitas ayuda? Escríbenos` | vacío = sin burbuja |
| `whatsapp_etiqueta` | text | `Chatea con nosotros` | etiqueta al hover/foco y parte del nombre accesible |
| `whatsapp_posicion` | select | `derecha` | `derecha` / `izquierda` |
| `whatsapp_mostrar_desktop` | checkbox | `true` | |
| `whatsapp_mostrar_movil` | checkbox | `true` | |
| `whatsapp_retraso_saludo` | range 0–15 s, paso 1 | `4` | 0 = saludo inmediato |

Sin settings de color: el verde de marca de WhatsApp (`#25D366`, hover `#1EBE5A`) es parte del reconocimiento del botón y de las guías de marca de WhatsApp; personalizarlo resta más de lo que suma. Queda expuesto como custom property (`--wa-bg`) por si se quiere cambiar en código.

### 2. Snippet `snippets/whatsapp-float.liquid` renderizado en el layout

Se renderiza en `layout/theme.liquid` justo después de `{% sections 'footer-group' %}` y antes del bloque del `discount-popup`, en todas las plantillas. El snippet:

1. Sale temprano si `whatsapp_activo` es falso, si ambos checkboxes de dispositivo están apagados o si el número normalizado tiene menos de 7 dígitos.
2. Normaliza el número con el mismo algoritmo que `contact-card` (filtrar dígitos, `580…` → `58…`).
3. Construye `https://wa.me/<dígitos>?text=<mensaje|url_encode>` (sin `?text=` si el mensaje está vacío).
4. Emite un `<style>` acotado al componente (patrón ya usado en `discount-popup`) y el marcado.

`wa.me` (y no `api.whatsapp.com/send`) porque es el formato corto oficial, abre la app en móvil y WhatsApp Web en desktop, y es el que ya usa la tienda.

### 3. Marcado y comportamiento

```
<div class="wa-float wa-float--derecha [wa-float--no-desktop] [wa-float--no-movil]"
     data-wa-float data-delay="4">
  <div class="wa-float__bubble" data-wa-bubble hidden>
    <a href="{wa_url}" target="_blank" rel="noopener" class="wa-float__bubble-text">{saludo}</a>
    <button type="button" class="wa-float__bubble-close" aria-label="Cerrar mensaje" data-wa-close>×</button>
  </div>
  <a href="{wa_url}" target="_blank" rel="noopener" class="wa-float__button"
     aria-label="{etiqueta} — Rosetta por WhatsApp (se abre en una ventana nueva)">
    <span class="wa-float__pulse" aria-hidden="true"></span>
    <svg …glifo oficial… aria-hidden="true" focusable="false"></svg>
    <span class="wa-float__status" aria-hidden="true"></span>
    <span class="wa-float__label" aria-hidden="true">{etiqueta}</span>
  </a>
</div>
```

- Dos enlaces reales (`<a>`), no `onclick`: funcionan sin JS, se pueden abrir con clic medio y los lectores de pantalla los anuncian como enlaces.
- `assets/whatsapp-float.js` (`defer`, vanilla, sin custom element para no añadir ciclo de vida innecesario): tras `data-delay` segundos muestra la burbuja salvo que `sessionStorage['rosetta:wa-bubble-dismissed']` exista; el botón de cerrar la oculta y escribe esa clave. Todo acceso a `sessionStorage` va en `try/catch` (modo privado). Si el saludo está vacío no se emite la burbuja ni se carga el script.

### 4. Diseño visual

- **Botón**: círculo de 60 px en desktop, 56 px en móvil (≥ 44 px táctil en ambos), glifo blanco de 30/28 px. Sombra en dos capas (`0 4px 12px rgba(0,0,0,.15), 0 12px 28px rgba(37,211,102,.35)`) para dar profundidad con tinte de marca.
- **Entrada**: aparece con `scale(.6)→1` + fade en 400 ms con `cubic-bezier(.34,1.56,.64,1)` (ligero rebote) tras ~600 ms, para no competir con el LCP.
- **Pulso**: anillo concéntrico que se expande y desvanece (`::before`/span) 3 veces y se detiene; no es un loop infinito molesto.
- **Hover/foco (desktop)**: `translateY(-2px) scale(1.05)`, sombra más intensa y la etiqueta se despliega como píldora a un lado (hacia el interior de la pantalla) con `clip-path`/opacity. En móvil no hay etiqueta (sin hover).
- **Estado**: punto verde claro con borde blanco en la esquina superior del botón, sugiere "en línea".
- **Burbuja**: tarjeta blanca con radio 16 px, sombra suave, cola apuntando al botón, texto en la tipografía del tema (`var(--font-body-family)`), botón de cerrar de 28 px. Entrada con slide + fade. Ancho máx. `min(260px, calc(100vw - 112px))` para no chocar con el botón en móviles estrechos.
- **Foco**: `:focus-visible` con anillo de 3 px de alto contraste (`outline` + `outline-offset: 3px`).
- **Movimiento reducido**: bajo `prefers-reduced-motion: reduce` se eliminan entrada, pulso y transiciones de transform.
- **Impresión**: `@media print { display: none }`.

### 5. Responsive, área segura y capas

- Contenedor `position: fixed` con `bottom: calc(24px + env(safe-area-inset-bottom))` y `right|left: 24px` en desktop; 16 px en móvil (`max-width: 749px`, breakpoint de Dawn).
- Visibilidad por dispositivo con clases modificadoras + media queries (`--no-movil` oculta < 750 px, `--no-desktop` oculta ≥ 750 px). Sin detección por JS.
- `z-index: 90`: por encima del contenido y del header sticky, por debajo del carrito lateral (1000). Los `<dialog>` modales (popup de descuento, disponibilidad de producto) están en la top layer y siempre quedan encima.
- Ocultar mientras haya capas abiertas: `body.overflow-hidden .wa-float, body.overflow-hidden-mobile .wa-float, body.overflow-hidden-tablet .wa-float { opacity: 0; visibility: hidden; pointer-events: none; }`. Reutiliza las clases que `global.js` ya pone; resuelve el caso del menú móvil, cuyo `z-index` es menor que 90.

## Risks / Trade-offs

- [El botón tapa controles anclados abajo en alguna plantilla, p. ej. paginación o un futuro "agregar al carrito" fijo en móvil] → Separación de 16–24 px, tamaño contenido y posición configurable (izquierda/derecha); verificar en ficha de producto y carrito en móvil.
- [El número del botón y el de la tarjeta de contacto pueden divergir si el comerciante cambia uno] → Documentar en el `info` del setting que es independiente de la página de contacto. Unificar en un ajuste global queda como posible mejora.
- [Clases `overflow-hidden*` cambian en una actualización de Refresh] → Son parte de Dawn desde hace años; si cambian, el único efecto es que el botón queda visible bajo el carrito (z-index menor), no se rompe nada.
- [El pulso y la burbuja distraen] → Pulso limitado a 3 ciclos, burbuja descartable y persistida por sesión, retraso configurable y saludo vacío para desactivarla.
- [Glifo de WhatsApp y uso de marca] → Se usa el glifo oficial sin modificar y el verde de marca, como exigen sus guías.

## Migration Plan

- Despliegue: push de código a `develop` y PR a `theme-develop`. Como el setting tiene `default`, el botón aparece activado con el número correcto sin guardar nada en el editor.
- Rollback: desactivar `whatsapp_activo` en el editor (inmediato) o revertir el commit.
- `config/settings_data.json` se actualizará solo cuando el comerciante guarde ajustes en el editor; ese cambio llega por `git pull` y no forma parte de este change.
