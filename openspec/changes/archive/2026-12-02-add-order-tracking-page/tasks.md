# Tasks

## 1. Preparación

- [x] 1.1 Ejecutar `git pull origin develop` y confirmar con `git status` que el árbol está limpio salvo `.atl/` y `openspec/`

## 2. Sección seguimiento-pedido.liquid

- [x] 2.1 Crear `sections/seguimiento-pedido.liquid` con el contenedor (fondo, ancho máximo, espaciados móvil/escritorio) y el bucle de `section.blocks` que agrupa bloques consecutivos de `boton`, `paso`, `estado` y `pregunta` (D2); verificar en `shopify theme dev` que un bloque de otro tipo intercalado parte el grupo
- [x] 2.2 Implementar los bloques `etiqueta`, `titulo` (acento, nivel h1/h2 con h1 por defecto, Poppins) y `texto` con sus settings (D3); verificar que un campo vacío no deja espacio
- [x] 2.3 Implementar el bloque `boton` con destino `mi_cuenta` vía `{% render 'login-url' %}` o `personalizado`, estilos primario/secundario e íconos SVG integrados (D4); verificar que "Ir a Mi cuenta" lleva al login configurado y que un botón personalizado sin enlace no se muestra
- [x] 2.4 Implementar el bloque `paso` (número por grupo, ícono, título, descripción) en cuadrícula y el bloque `estado` en línea de tiempo vertical en móvil y horizontal desde 750 px; verificar la numeración 1-2-3 y que al borrar un estado la línea continúa
- [x] 2.5 Implementar el bloque `pregunta` con `<details>`/`<summary>` y chevron, y el bloque `ayuda` (D5); verificar que la pregunta se abre con clic y con Tab + Enter
- [x] 2.6 Escribir el CSS en `{% stylesheet %}` con variables `--sp-*` y la paleta de Rosetta; verificar a 320, 375, 768, 990 y 1440 px que no hay scroll horizontal
- [x] 2.7 Escribir el schema en español: settings de sección, los 8 tipos de bloque, `max_blocks: 30` y el preset con el contenido de D6; verificar que cada `range` tiene al menos 3 pasos y defaults en un paso
- [x] 2.8 Ejecutar `shopify theme check` y corregir los errores de `sections/seguimiento-pedido.liquid`

## 3. Plantilla de página (excepción de contenido)

- [x] 3.1 Pedir aprobación explícita para crear `templates/page.orden-de-seguimiento.json`; sin aprobación, omitir 3.2 y documentar que la plantilla se arma en el editor añadiendo la sección
- [x] 3.2 Crear `templates/page.orden-de-seguimiento.json` solo con la sección `seguimiento-pedido` y los bloques del preset (D7); verificar con `shopify theme check` que es válida

## 4. Verificación en el editor y en la tienda

- [ ] 4.1 En el editor de temas, con la plantilla `orden-de-seguimiento`: añadir, reordenar, eliminar y configurar un bloque de cada tipo (etiqueta, título, texto, botón, paso, estado, pregunta, ayuda) y confirmar que solo cambia el bloque editado
- [ ] 4.2 Cargar en el botón "Escríbenos por WhatsApp" el mismo enlace `wa.me` de la página de contacto y verificar que abre WhatsApp
- [x] 4.3 En el administrador de Shopify, asignar la plantilla `orden-de-seguimiento` a la página "Orden de seguimiento" y verificar que "Seguir mi pedido" del encabezado lleva a la página con todo el contenido y un único H1
- [x] 4.4 Abrir otra página con la plantilla por defecto y verificar que no cambió

## 5. Cierre

- [x] 5.1 Verificar con `git diff --name-only` que el commit de código solo contiene `sections/seguimiento-pedido.liquid`, `snippets/seguimiento-pedido-icon.liquid` y `openspec/changes/add-order-tracking-page/`, sin `templates/*.json`, `sections/*-group.json` ni `config/settings_data.json`
- [x] 5.2 Commit de código con conventional commits (`feat(tracking): ...`) y, si 3.2 se aprobó, un commit separado solo con `templates/page.orden-de-seguimiento.json`; push a `origin/develop` y verificar que los commits están en el remoto
