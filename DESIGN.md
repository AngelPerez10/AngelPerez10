---
name: "Colima al alba"
description: "Perfil de Angel Pérez en GitHub"
colors:
  ciruela: "#4b2345"
  mora: "#723361"
  blanco: "#ffffff"
  durazno: "#ffb8aa"
  tinta: "#241937"
  noche: "#291744"
  marfil: "#fff9f7"
  rosa: "#ffdfdc"
  horizonte: "#ff966f"
  frambuesa: "#b14b78"
  disponible: "#23935f"
typography:
  nombre:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "86px"
    fontWeight: 760
    letterSpacing: "-0.035em"
  nombre-movil:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "51px"
    fontWeight: 760
    letterSpacing: "-0.035em"
  puesto:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "28px"
    fontWeight: 530
  puesto-movil:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "20px"
    fontWeight: 530
  accion:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "15px"
    fontWeight: 620
rounded:
  portada: "11px"
  accion: "8px"
components:
  portada:
    textColor: "{colors.marfil}"
    typography: "{typography.nombre}"
    rounded: "{rounded.portada}"
    width: "100%"
  portada-movil:
    textColor: "{colors.marfil}"
    typography: "{typography.nombre-movil}"
    rounded: "{rounded.portada}"
    width: "100%"
  portfolio:
    backgroundColor: "{colors.ciruela}"
    textColor: "{colors.blanco}"
    typography: "{typography.accion}"
    rounded: "{rounded.accion}"
    width: "108px"
    height: "44px"
  portfolio-oscuro:
    backgroundColor: "{colors.durazno}"
    textColor: "{colors.tinta}"
    typography: "{typography.accion}"
    rounded: "{rounded.accion}"
    width: "108px"
    height: "44px"
  cv:
    textColor: "{colors.mora}"
    typography: "{typography.accion}"
    rounded: "{rounded.accion}"
    width: "64px"
    height: "44px"
  cv-oscuro:
    textColor: "{colors.durazno}"
    typography: "{typography.accion}"
    rounded: "{rounded.accion}"
    width: "64px"
    height: "44px"
  contact:
    textColor: "{colors.mora}"
    typography: "{typography.accion}"
    rounded: "{rounded.accion}"
    width: "102px"
    height: "44px"
  contact-oscuro:
    textColor: "{colors.durazno}"
    typography: "{typography.accion}"
    rounded: "{rounded.accion}"
    width: "102px"
    height: "44px"
  disponibilidad:
    backgroundColor: "{colors.disponible}"
    size: "14px"
---

# Colima al alba

## Overview

El volcán de Colima al amanecer sitúa a Angel Pérez en su ciudad. El cielo oscuro deja espacio para leer el nombre y el puesto antes de pasar al trabajo.

El perfil se lee en inglés y en una sola columna. GitHub controla la tipografía del Markdown, los márgenes, los enlaces y el foco de teclado. Los valores de esta guía corresponden a los SVG del perfil.

- Paisaje en pixel art con el texto inmóvil.
- Ubicación y disponibilidad a la vista.
- Portafolio destacado junto al CV y al contacto.

## Colors

El cielo violeta se aclara hacia el horizonte naranja. El nombre en marfil y el puesto en rosa pálido quedan sobre la zona oscura. Reserva el verde para la disponibilidad y el frambuesa para el icono de ubicación. Los emblemas y el stack usan el mismo cielo, con dibujos en marfil, durazno y ámbar.

En tema claro, Portfolio lleva fondo ciruela y texto blanco. En oscuro, lleva fondo durazno y texto tinta. CV y Contact conservan el fondo transparente con borde y texto en mora o durazno, según el tema.

## Typography

Bricolage Grotesque se incrusta en la portada y las tres acciones. Los tamaños se expresan en las coordenadas internas del SVG y escalan con la imagen.

## Layout

La portada de escritorio (1000 × 320) deja el nombre a la izquierda y el volcán a la derecha. Con la ventana hasta 580 px, y otra vez entre 768 y 840 px, `<picture>` usa una composición propia (400 × 260) con el texto encima del paisaje. El segundo tramo existe porque la barra lateral del perfil deja al README unos 400 px. En ese tramo y desde 1280 px, donde la columna mide 846 px, se declara el alto para que la página no salte al cargar. El stack sigue los mismos tramos.

## Elevation & Depth

Las montañas, el lago y los pinos se superponen en planos cada vez más oscuros. La portada empieza de noche: el sol sale de detrás de la sierra, el volcán humea y el lago se enciende. En el stack, los logotipos suben desde la orilla uno por uno. Todo corre una vez y termina antes de cinco segundos, porque GitHub no permite poner un botón de pausa. Con movimiento reducido se ve directamente la escena final.

## Components

- **Acciones.** Cada enlace contiene una imagen de 44 px de alto con icono, rótulo y texto alternativo. La variante oscura se selecciona con `prefers-color-scheme`.
- **Proyectos.** Cada uno lleva un emblema de 16 × 16 píxeles a la izquierda, un encabezado de tercer nivel, una descripción breve y cada tecnología en código en línea. Deja cuatro proyectos visibles y agrupa los otros tres en `<details>`. El margen transparente del emblema mantiene el texto alineado; `<br clear="left">` cierra cada bloque.
- **Tecnologías.** Cierra el perfil con los logotipos como faroles sobre el lago y una tabla de cuatro áreas. Incluye solo lo que usan los proyectos o sostiene el trabajo diario; deja fuera lo que se da por hecho, como Git. La imagen es decorativa: todo nombre debe estar escrito en la tabla.
- **Imágenes decorativas.** Ponlas dentro de `<picture>` aunque tengan una sola versión. GitHub convierte las imágenes sueltas en enlaces a su archivo, y sin texto alternativo quedarían como enlaces sin nombre.

## Do's and Don'ts

- **Conserva** la disponibilidad escrita junto al punto verde y el nombre y puesto en el texto alternativo de la portada.
- **Comprueba** que a 320 px se lean las tres acciones en ambos temas y que el desplegable funcione con el teclado.
- **Evita** convertir las descripciones en imágenes o enlazar repositorios privados.

## Estados

- **Carga.** El nombre y el puesto se leen desde el primer cuadro; el texto alternativo cubre la espera.
- **Error.** Si una imagen falla, queda su texto alternativo, los botones pasan a enlaces de texto y la tabla mantiene todo el stack.
- **Sin movimiento.** Se muestra la escena final.

El perfil no consulta datos, así que no tiene estados de vacío ni de permiso.

## Mantenimiento

Edita los textos y destinos en `README.md`. El dibujo del paisaje se genera en `scripts/colima.mjs` con una semilla fija. Los emblemas se dibujan con letras en `scripts/emblems.mjs` y el stack se compone en `scripts/stack.mjs` con los logotipos de `scripts/logos.json` (Simple Icons, CC0). `scripts/png.mjs` guarda el paisaje con paleta para reducir su peso. `scripts/build.mjs` produce los SVG de ambos tamaños, recorta la fuente y copia la licencia a `assets/Bricolage-OFL.txt`.

Con Node.js y pnpm 10, ejecuta los siguientes comandos desde la raíz del repositorio.

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm test
```

Incluye los SVG generados cuando actualices el diseño. GitHub los lee directamente del repositorio.
