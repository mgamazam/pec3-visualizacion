# Reservar antes, ¿cancelar más?

PEC3 - M2.859 Visualización de datos - UOC

Una historia visual e interactiva sobre la relación entre la antelación de una reserva y su cancelación en dos hoteles de Portugal.

## Ver la web

[Reservar antes, ¿cancelar más? — Abrir la visualización](https://mgamazam.github.io/pec3-visualizacion/)

## La historia

Una reserva realizada con meses de antelación puede parecer una buena noticia para un hotel, pero no garantiza que el cliente llegue a alojarse.

Al analizar 117.395 reservas, los grupos de mayor antelación presentan una proporción más alta de cancelaciones en ambos hoteles. Sin embargo, cuando miramos únicamente las cancelaciones de última semana, la proporción sobre el total de reservas disminuye. Para interpretar las reservas, también importa cuánto tiempo queda hasta la llegada cuando se cancelan.

La historia recorre esta comparación y permite explorar las diferencias entre hoteles y grupos de antelación.

## Recorrido visual

| Escena | Pregunta | Visualización |
|--------|----------|---------------|
| 01. Las reservas | ¿Cuántas reservas terminan en una estancia? | Cuadrícula animada de 100 reservas y cifras exactas |
| 02. La antelación | ¿Qué ocurre cuando reservamos con más antelación? | Barras de cancelación por intervalo |
| 03. Los dos hoteles | ¿Se comportan igual City Hotel y Resort Hotel? | Barras interactivas y detalle del grupo seleccionado |
| 04. El tiempo para reaccionar | ¿Cuándo se producen las cancelaciones? | Líneas de cancelaciones totales y de última semana, y distribución del margen |

## Estructura

```text
index.html
README.md
css/
  styles.css
js/
  charts.js
data/
  datos.js
  datos_resumen.csv
  comparacion_limpieza.csv
```

`index.html`: contiene los textos y la estructura. `styles.css`: el diseño. `charts.js`: los gráficos y las interacciones. La carpeta `data` reúne las cifras agregadas que utiliza la web y las tablas descargables.

## Tecnología

La exploración y los cálculos se realizaron en R. La web está desarrollada con HTML, CSS y JavaScript, con gráficos SVG y elementos HTML, sin librerías externas.

Para verla localmente, basta con abrir `index.html` en un navegador.

## Datos y metodología

Los datos corresponden a un hotel urbano de Lisboa y un resort del Algarve, con llegadas previstas entre julio de 2015 y agosto de 2017.

El análisis utiliza 117.395 reservas filtradas y conserva una comparación con las 119.390 filas originales para comprobar el efecto de la limpieza. Se consideran cancelaciones explícitas los registros con estado `Canceled`; los casos `No-Show` se presentan por separado.

Las comparaciones son descriptivas: no demuestran que reservar antes provoque una cancelación ni permiten saber si el hotel recuperó la venta. La metodología de la web explica los filtros, los denominadores, las limitaciones y el uso de inteligencia artificial.

Fuente: António, de Almeida y Nunes (2019), [Hotel booking demand datasets](https://pmc.ncbi.nlm.nih.gov/articles/PMC6297060/).



