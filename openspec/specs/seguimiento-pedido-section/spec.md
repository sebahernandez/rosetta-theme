# seguimiento-pedido-section Specification

## Purpose

Define la sección "Seguimiento de pedido": una página informativa con identidad de Rosetta Market que explica al cliente cómo consultar el estado de su pedido, construida con bloques que se editan por separado desde el editor de temas.

## Requirements

### Requirement: Contenido por defecto profesional

Al añadirse con su configuración inicial, la sección SHALL mostrar un mensaje profesional en español sobre el seguimiento de pedidos en Rosetta Market. Incluye etiqueta, título, texto introductorio, dos botones, tres pasos, cuatro estados del pedido, tres preguntas frecuentes y una tarjeta de ayuda.

#### Scenario: Sección recién añadida

- **WHEN** el comerciante añade la sección "Seguimiento de pedido" con su configuración inicial
- **THEN** ve la etiqueta "Seguimiento de pedidos", el título "Sigue tu pedido paso a paso", un texto introductorio, los botones "Ir a Mi cuenta" y "Escríbenos por WhatsApp", los pasos "Revisa tu correo", "Ingresa a Mi cuenta" y "Consulta el estado", los estados "Pedido recibido", "En preparación", "En camino" y "Entregado", tres preguntas frecuentes y una tarjeta de ayuda

#### Scenario: Página sin contenido escrito en el administrador

- **WHEN** la página de Shopify asignada a la plantilla tiene el cuerpo vacío
- **THEN** la página igual muestra el contenido completo de la sección y no queda vacía

### Requirement: Elementos como bloques gestionables

Cada elemento visible de la sección SHALL ser un bloque que el comerciante puede añadir, reordenar, eliminar y configurar desde el editor de temas. Los tipos son: etiqueta, título, texto, botón, paso, estado, pregunta y tarjeta de ayuda. La sección SHALL admitir hasta 30 bloques.

#### Scenario: Añadir un bloque

- **WHEN** el comerciante añade un bloque "Pregunta" a la sección
- **THEN** la nueva pregunta aparece en la página en la posición donde se añadió

#### Scenario: Reordenar bloques

- **WHEN** el comerciante mueve el bloque de título por encima del bloque de etiqueta
- **THEN** la página muestra el título antes que la etiqueta

#### Scenario: Eliminar un bloque

- **WHEN** el comerciante elimina el bloque "Estado" con el texto "En camino"
- **THEN** ese estado deja de mostrarse y la línea de tiempo continúa con los estados restantes

#### Scenario: Configurar un bloque

- **WHEN** el comerciante cambia el texto o un color de un bloque
- **THEN** solo ese bloque cambia y los demás conservan su configuración

#### Scenario: Elemento vacío

- **WHEN** el comerciante deja vacío un campo opcional de un bloque, como la descripción de un paso
- **THEN** ese campo no se muestra ni deja espacio vacío

### Requirement: Agrupación visual de bloques consecutivos

Los bloques consecutivos del mismo tipo SHALL mostrarse agrupados: los botones en una fila, los pasos en una cuadrícula numerada, los estados en una línea de tiempo y las preguntas en una lista de acordeón. Un bloque de otro tipo entre ellos SHALL iniciar un grupo nuevo.

#### Scenario: Pasos consecutivos

- **WHEN** la sección tiene tres bloques "Paso" seguidos
- **THEN** se muestran juntos como una cuadrícula numerada 1, 2 y 3

#### Scenario: Grupo interrumpido

- **WHEN** el comerciante coloca un bloque "Texto" entre dos bloques "Botón"
- **THEN** cada botón se muestra en su propia fila, separada por el texto

### Requirement: Título principal de la página

El bloque título SHALL poder mostrarse como encabezado principal (H1) o secundario (H2). Por defecto, el título del encabezado SHALL ser el H1 de la página.

#### Scenario: Título por defecto

- **WHEN** un visitante abre la página de seguimiento con la configuración inicial
- **THEN** "Sigue tu pedido paso a paso" es el único encabezado principal de la página

### Requirement: Botón hacia Mi cuenta

El bloque botón SHALL poder apuntar al login propio de Rosetta Market ("Mi cuenta") o a un enlace personalizado. Con destino "Mi cuenta", el botón SHALL usar la URL de login configurada en el theme. Un botón con destino personalizado sin enlace SHALL no mostrarse.

#### Scenario: Ir a Mi cuenta

- **WHEN** un visitante pulsa "Ir a Mi cuenta"
- **THEN** llega a la página de login de Rosetta Market configurada en el theme

#### Scenario: Enlace de WhatsApp

- **WHEN** el comerciante configura el botón "Escríbenos por WhatsApp" con un enlace `https://wa.me/...`
- **THEN** al pulsarlo se abre la conversación de WhatsApp

#### Scenario: Botón sin enlace

- **WHEN** un botón con destino personalizado no tiene enlace configurado
- **THEN** el botón no se muestra en la página

### Requirement: Preguntas frecuentes desplegables

Cada bloque pregunta SHALL mostrarse cerrado, con la pregunta visible, y SHALL desplegar su respuesta al activarlo con ratón, toque o teclado.

#### Scenario: Abrir una pregunta

- **WHEN** un visitante activa la pregunta "¿Cuánto tarda en llegar mi pedido?"
- **THEN** se muestra su respuesta debajo de la pregunta

#### Scenario: Acceso con teclado

- **WHEN** un visitante enfoca una pregunta con Tab y pulsa Enter
- **THEN** la respuesta se despliega

### Requirement: Diseño responsive

La sección SHALL verse sin desplazamiento horizontal desde 320 px de ancho. En móvil, pasos y estados SHALL apilarse en una columna. Desde 750 px, los pasos SHALL mostrarse en varias columnas y los estados en una línea horizontal.

#### Scenario: Móvil

- **WHEN** un visitante abre la página en un teléfono de 375 px de ancho
- **THEN** los pasos y los estados se ven en una columna y no hay scroll horizontal

#### Scenario: Escritorio

- **WHEN** un visitante abre la página en una pantalla de 1440 px
- **THEN** los pasos se ven lado a lado y los estados forman una línea de tiempo horizontal
