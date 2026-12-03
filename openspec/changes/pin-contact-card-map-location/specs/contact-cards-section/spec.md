# Spec Delta

## ADDED Requirements

### Requirement: Ubicación fija del mapa de la tarjeta

Cada tarjeta SHALL permitir configurar coordenadas fijas (latitud, longitud) para su mapa de fondo. Con coordenadas válidas, el mapa SHALL mostrar ese punto exacto para todos los visitantes, sin depender de su región, idioma, IP o VPN. Sin coordenadas, el mapa SHALL ubicarse por la dirección configurada, como hasta ahora.

#### Scenario: Visitante con VPN

- **GIVEN** la tarjeta "Delivery" tiene las coordenadas 10.7883439, -68.3245891
- **WHEN** un visitante abre la página de contacto conectado por VPN desde otro país
- **THEN** el mapa de la tarjeta muestra el mismo punto en Tucacas que ve un visitante en Venezuela

#### Scenario: Coordenadas con espacios

- **WHEN** el comerciante escribe las coordenadas como "10.7883439, -68.3245891" (con espacio tras la coma)
- **THEN** el mapa muestra el mismo punto que con "10.7883439,-68.3245891"

#### Scenario: Sin coordenadas

- **WHEN** la tarjeta tiene dirección del mapa y las coordenadas están vacías
- **THEN** el mapa se ubica por la dirección, igual que antes del cambio

#### Scenario: Solo coordenadas

- **WHEN** la tarjeta tiene coordenadas y la dirección del mapa vacía
- **THEN** la tarjeta muestra el mapa de fondo con su etiqueta y acción

### Requirement: Enlace propio de la acción del mapa

Cada tarjeta SHALL permitir configurar una URL propia para la acción del mapa ("Cómo llegar"). Con URL configurada, la acción SHALL abrir exactamente esa URL en una pestaña nueva. Sin URL, la acción SHALL abrir Google Maps en las coordenadas configuradas o, si no las hay, en la dirección del mapa.

#### Scenario: URL de la ficha del local

- **GIVEN** la tarjeta "Delivery" tiene como enlace la URL de la ficha "ROSETTA MARKET" en Google Maps
- **WHEN** un visitante, con o sin VPN, pulsa "Cómo llegar"
- **THEN** se abre en una pestaña nueva la ficha de ROSETTA MARKET en Google Maps

#### Scenario: Sin URL propia y con coordenadas

- **WHEN** la tarjeta tiene coordenadas y el enlace propio vacío
- **THEN** "Cómo llegar" abre Google Maps en esas coordenadas

#### Scenario: Sin URL propia ni coordenadas

- **WHEN** la tarjeta solo tiene dirección del mapa
- **THEN** "Cómo llegar" abre la búsqueda de esa dirección en Google Maps, igual que antes del cambio
