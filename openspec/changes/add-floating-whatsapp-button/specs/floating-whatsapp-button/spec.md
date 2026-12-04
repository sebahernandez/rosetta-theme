# Spec Delta

## Purpose

Ofrece a los clientes un acceso permanente y visible al WhatsApp de contacto de Rosetta desde cualquier página de la tienda, en desktop y móvil, mediante un botón flotante configurable desde los ajustes globales del tema.

## ADDED Requirements

### Requirement: Botón flotante visible en toda la tienda

Cuando está activado, la tienda SHALL mostrar un botón flotante de WhatsApp fijo en una esquina inferior del viewport en todas las páginas de la tienda online. El botón SHALL permanecer en su posición al hacer scroll y SHALL no desplazar ni tapar de forma permanente el contenido de la página.

#### Scenario: Botón presente en cualquier página

- **WHEN** un cliente visita la portada, una colección, una ficha de producto, el carrito o una página de contenido con el botón activado
- **THEN** ve el botón de WhatsApp en la esquina inferior configurada

#### Scenario: Botón fijo durante el scroll

- **WHEN** el cliente hace scroll hasta el final de una página larga
- **THEN** el botón sigue visible en la misma esquina del viewport

#### Scenario: Botón desactivado

- **WHEN** el comerciante desactiva el botón en los ajustes del tema
- **THEN** el botón no aparece en ninguna página

### Requirement: Apertura de conversación de WhatsApp

Al pulsar el botón, la tienda SHALL abrir una conversación de WhatsApp con el número configurado, con el mensaje inicial configurado ya escrito, en una pestaña nueva en desktop o en la app de WhatsApp en móvil, sin hacer salir al cliente de la tienda en desktop.

#### Scenario: Conversación con el número de Rosetta

- **WHEN** el cliente pulsa el botón con la configuración por defecto
- **THEN** se abre WhatsApp con una conversación al número +58 424 794 1114 y el mensaje inicial por defecto prellenado

#### Scenario: Desktop conserva la tienda

- **WHEN** el cliente pulsa el botón en un navegador de escritorio
- **THEN** WhatsApp se abre en una pestaña nueva y la pestaña de la tienda permanece abierta

#### Scenario: Móvil abre la app

- **WHEN** el cliente pulsa el botón en un móvil con WhatsApp instalado
- **THEN** se abre la app de WhatsApp en la conversación con Rosetta

### Requirement: Número tolerante al formato

La tienda SHALL aceptar el número configurado con espacios, guiones, paréntesis, prefijo `+` o el `0` troncal venezolano tras el código de país, y SHALL generar siempre un enlace de WhatsApp válido en formato internacional solo con dígitos. Si el número queda vacío, el botón SHALL no mostrarse.

#### Scenario: Número con formato local mezclado

- **WHEN** el comerciante configura el número como "+58 04247 941114"
- **THEN** el botón abre la conversación con 584247941114

#### Scenario: Número vacío

- **WHEN** el comerciante deja el número vacío con el botón activado
- **THEN** el botón no aparece en ninguna página

### Requirement: Diseño visual profesional

El botón SHALL mostrarse como un círculo con el color de marca de WhatsApp y su glifo oficial, con sombra suave, un indicador de disponibilidad y una animación de pulso sutil que atrae la atención sin repetirse de forma continua. Al pasar el cursor o enfocar el botón SHALL dar respuesta visual.

#### Scenario: Apariencia en reposo

- **WHEN** la página termina de cargar
- **THEN** el botón aparece con una entrada suave, el glifo de WhatsApp centrado y un punto de disponibilidad

#### Scenario: Interacción en desktop

- **WHEN** el cliente pasa el cursor sobre el botón
- **THEN** el botón responde visualmente (elevación o escala) y muestra la etiqueta de ayuda

#### Scenario: Movimiento reducido

- **WHEN** el sistema del cliente tiene activada la preferencia de reducir movimiento
- **THEN** el botón se muestra sin animaciones de pulso ni de entrada

### Requirement: Burbuja de saludo descartable

La tienda SHALL mostrar junto al botón una burbuja con el texto de saludo configurado unos segundos después de cargar la página, con un control para cerrarla. Una vez cerrada, la burbuja SHALL no volver a aparecer durante la misma sesión de navegación. Si el texto de saludo está vacío, la burbuja SHALL no mostrarse.

#### Scenario: Saludo tras unos segundos

- **WHEN** el cliente permanece unos segundos en la página por primera vez en la sesión
- **THEN** aparece la burbuja "¿Necesitas ayuda? Escríbenos" junto al botón

#### Scenario: Cerrar el saludo

- **WHEN** el cliente cierra la burbuja y navega a otra página
- **THEN** la burbuja no vuelve a aparecer en esa sesión y el botón sigue visible

#### Scenario: Pulsar la burbuja

- **WHEN** el cliente pulsa el texto de la burbuja
- **THEN** se abre la misma conversación de WhatsApp que con el botón

### Requirement: Adaptación a desktop y móvil

El botón SHALL adaptar su tamaño y separación a cada dispositivo, manteniendo un área táctil de al menos 44×44 px, y SHALL respetar el área segura inferior de los dispositivos con notch o barra de inicio. El comerciante SHALL poder ocultarlo por separado en desktop o en móvil.

#### Scenario: Móvil con barra de inicio

- **WHEN** un cliente abre la tienda en un iPhone con barra de inicio
- **THEN** el botón queda por encima de la barra de inicio, sin quedar recortado

#### Scenario: Ocultar solo en móvil

- **WHEN** el comerciante desactiva la visibilidad en móvil
- **THEN** el botón aparece en desktop y no aparece en pantallas móviles

### Requirement: Posición configurable

El comerciante SHALL poder elegir si el botón aparece en la esquina inferior derecha o izquierda; la burbuja de saludo SHALL abrirse hacia el interior de la pantalla en ambos casos.

#### Scenario: Esquina izquierda

- **WHEN** el comerciante elige la posición izquierda
- **THEN** el botón aparece en la esquina inferior izquierda y la burbuja se abre hacia la derecha

### Requirement: Convivencia con capas superpuestas

El botón SHALL quedar por debajo del carrito lateral, el menú móvil, la búsqueda y los modales de la tienda, y SHALL ocultarse mientras alguno de ellos esté abierto, para no tapar sus controles.

#### Scenario: Carrito lateral abierto

- **WHEN** el cliente abre el carrito lateral
- **THEN** el botón no se ve ni se puede pulsar hasta que el carrito se cierra

#### Scenario: Popup de descuento

- **WHEN** se muestra el popup de descuento en la portada
- **THEN** el popup queda por encima del botón y el botón no interfiere con sus controles

### Requirement: Accesibilidad

El botón SHALL tener un nombre accesible descriptivo, SHALL ser alcanzable y activable con teclado con un indicador de foco visible, y el control para cerrar la burbuja SHALL ser también operable por teclado con su propio nombre accesible.

#### Scenario: Navegación con teclado

- **WHEN** un cliente recorre la página con la tecla Tab
- **THEN** el botón recibe foco con un anillo visible y se activa con Enter

#### Scenario: Lector de pantalla

- **WHEN** un lector de pantalla anuncia el botón
- **THEN** lee un nombre como "Chatear con Rosetta por WhatsApp" y que se abre en una ventana nueva

### Requirement: Configuración desde los ajustes del tema

La tienda SHALL ofrecer en la configuración global del tema un grupo "WhatsApp flotante" donde el comerciante pueda activar el botón y editar número, mensaje inicial, texto de saludo, etiqueta de ayuda, posición y visibilidad por dispositivo. Los valores por defecto SHALL dejar el botón activado con el número +58 424 794 1114.

#### Scenario: Valores por defecto

- **WHEN** se publica el tema sin que el comerciante haya tocado el grupo "WhatsApp flotante"
- **THEN** el botón aparece activado en desktop y móvil, a la derecha, con el número +58 424 794 1114

#### Scenario: Cambio de mensaje

- **WHEN** el comerciante cambia el mensaje inicial y guarda
- **THEN** al pulsar el botón la conversación se abre con el nuevo mensaje prellenado
