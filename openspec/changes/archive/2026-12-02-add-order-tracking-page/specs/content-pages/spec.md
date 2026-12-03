# Spec Delta

## ADDED Requirements

### Requirement: Página de seguimiento de pedidos

La tienda SHALL ofrecer una plantilla de página "orden-de-seguimiento" compuesta por la sección "Seguimiento de pedido". La página `/pages/orden-de-seguimiento`, destino del enlace "Seguir mi pedido" del encabezado, SHALL usar esa plantilla y SHALL NOT mostrarse vacía.

#### Scenario: Visitante abre el seguimiento desde el encabezado

- **WHEN** un visitante pulsa "Seguir mi pedido" en el encabezado
- **THEN** llega a `/pages/orden-de-seguimiento` y ve la información de seguimiento con el layout de la tienda (encabezado y pie)

#### Scenario: Comerciante edita la página de seguimiento

- **WHEN** el comerciante edita textos, enlaces o bloques de la plantilla "orden-de-seguimiento" en el editor de temas
- **THEN** la página pública refleja los cambios sin modificar código

#### Scenario: Otras páginas no cambian

- **WHEN** un visitante abre otra página que usa la plantilla por defecto
- **THEN** la ve igual que antes del cambio, con su título y contenido
