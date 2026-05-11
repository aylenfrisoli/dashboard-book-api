# 📚 BiblioTrece — Dashboard de gestión bibliotecaria

> Sistema full-stack construido **sin frameworks**. Solo Node.js nativo, Vanilla JS y mucho amor por los fundamentos.

Soy **Aylén Frísoli**, desarrolladora en formación. Este proyecto nació al terminar mi cursada de Node.js. Mientras aprendíamos las bases del Backend, sentí la necesidad de ir un paso más allá, quería conectar mis dos mundos, ya que soy más amiga de lo visual, que de los comandos en consola!
---

## ¿Qué es BiblioTrece?

Una aplicación para gestionar el catálogo de una biblioteca: libros, autores y editoriales. Permite crear, editar, buscar, filtrar y eliminar registros desde una interfaz web moderna.

---

## Arquitectura del sistema

El sistema tiene tres capas que se comunican con protocolos distintos:

```
┌──────────────────────────────────────────────────────┐
│                    NAVEGADOR                         │
│           index.html  +  JS                          │
└─────────────────────┬────────────────────────────────┘
                      │  HTTP  (puerto 3000)
                      ▼
┌──────────────────────────────────────────────────────┐
│                 web_server.js                        │
│     Bridge HTTP → TCP  +  servidor de estáticos      │
└─────────────────────┬────────────────────────────────┘
                      │  TCP  (puerto 8080)
                      ▼
┌──────────────────────────────────────────────────────┐
│                   server.js                          │
│            Servidor TCP  ·  MVC  ·  JSON             │
└──────────────────────────────────────────────────────┘
```

###  El Backend 

El núcleo es un **servidor TCP** escrito con el módulo `net` de Node.js. Habla un protocolo propio: comandos en texto plano separados por `\n`, con respuestas en JSON.

```
OBTENER LIBROS
AGREGAR LIBRO {"title":"Rayuela","authorName":"Julio Cortázar",...}
ACTUALIZAR LIBRO <uuid> {"title":"Rayuela (edición 2024)"}
ELIMINAR LIBRO <uuid>
```

Lo mismo aplica para `AUTORES` y `EDITORIALES`.

Internamente sigue el **patrón MVC**:

- **Models** leen el archivo JSON, mutan el array en memoria y escriben de nuevo. Sin ORM — `fs.readFileSync` y `fs.writeFileSync`, directo al grano.
- **Controllers** validan la entrada y resuelven relaciones: cuando un libro llega con `authorName`, el controller llama a `findByName()` para obtener el UUID antes de guardar.
- **Views** (un único `responseFormatter.js`) envuelven toda respuesta en `{ status: "success"|"error", data|message }`.

La persistencia vive en tres archivos JSON en `data/`. Se pueden editar directamente para cambiar los datos de prueba.

### El Bridge

El navegador habla HTTP. El servidor habla TCP. Necesitaba unirlos.

`web_server.js` es un servidor HTTP nativo que hace dos cosas:

1. **Sirve el frontend**: HTML, CSS y JS.
2. **Traduce requests**: cada llamada a `/api/books`, `/api/authors` o `/api/publishers` abre una conexión TCP, envía el comando equivalente, espera la respuesta y la reenvía como JSON al navegador.

**Decisión de diseño clave**: abre una **conexión TCP nueva por cada request**, en lugar de una conexión compartida. El protocolo es request/response puro (un comando = una respuesta), así que compartir conexiones entre requests concurrentes mezclaría las respuestas.

**Traducción de campos**: el backend usa inglés (`title`, `name`, `nationality`), el frontend usa español (`titulo`, `nombre`, `nacionalidad`). El bridge traduce en ambas direcciones.

`GET /api/books` es el caso más interesante: hace tres llamadas TCP en paralelo (`Promise.all`) para obtener libros, autores y editoriales, y luego une los nombres antes de responder — porque el backend solo almacena IDs.

### El Frontend

Una **SPA (Single Page Application)** en JS puro. Tres vistas (Libros, Autores, Editoriales) y un drawer lateral para crear y editar. 

El JS está dividido en cuatro archivos que se cargan en orden:

| Archivo | Responsabilidad |
|---|---|
| `js/api.js` | `apiFetch()` centraliza todas las llamadas HTTP |
| `js/templates.js` | Funciones puras: datos → strings de HTML + `esc()` para prevenir XSS |
| `js/ui.js` | Referencias al DOM, render, router, drawer, CRUD handlers, bulk-delete |
| `js/app.js` | Estado global (`App`) e `init()` que conecta todos los listeners |

El estado vive en un único objeto `App`. Toda la UI lee de ahí — cuando llegan datos del servidor se actualiza `App.data` y se vuelve a renderizar la tabla. Sin reactividad mágica, solo funciones que se llaman en el momento correcto.

El diseño usa **Tailwind CSS v3** con una paleta personalizada definida en `tailwind.config.js` y tipografía con Google Fonts (Geist + Instrument Serif).

---

## Tecnologías utilizadas

| Tecnología | Módulo / herramienta | Dónde |
|---|---|---|
| Node.js | `net` | Servidor TCP (`server.js`), bridge (`web_server.js`) |
| Node.js | `http` | Bridge HTTP (`web_server.js`) |
| Node.js | `fs`, `path` | Persistencia en JSON y archivos estáticos |
| Node.js | `readline` | Cliente de consola (`client.js`) |
| `uuid` v4 | — | Generación de IDs en los models |
| JavaScript ES6+ | async/await, template literals | SPA completa (`js/`) |
| Tailwind CSS v3 | CDN + config custom | `index.html`, `tailwind.config.js` |
| Google Fonts | Geist, Instrument Serif | `index.html` |

---

## Estructura del proyecto

| Archivo / Carpeta | Descripción |
|---|---|
| `server.js` | Entrada del backend — servidor TCP en puerto 8080 |
| `web_server.js` | Bridge HTTP→TCP + servidor de estáticos en puerto 3000 |
| `client.js` | Cliente TCP interactivo por consola (menú 1–16) |
| `controllers/` | Lógica de negocio y resolución de relaciones nombre→ID |
| `models/` | Acceso a datos: lectura/escritura de archivos JSON |
| `views/responseFormatter.js` | Formatea todas las respuestas del servidor TCP |
| `data/` | Persistencia: `books.json`, `authors.json`, `publishers.json` |
| `index.html` | Shell HTML de la SPA |
| `js/api.js` | Capa de comunicación HTTP del frontend |
| `js/templates.js` | Generadores de HTML (filas de tabla, formularios) |
| `js/ui.js` | Render, router, drawer y event handlers |
| `js/app.js` | Estado global e inicialización |
| `styles.css` | Estilos que complementan Tailwind |
| `tailwind.config.js` | Paleta y tipografía personalizadas |

---

## Instalación y uso

### Requisitos previos

- Node.js v18 o superior

### Paso 1 — Clonar e instalar

```bash
git clone <url-del-repo>
cd dashboard-book-api
npm install
```

---

### Opción A — Dashboard web (recomendado)

Necesitás dos terminales abiertas al mismo tiempo.

**Terminal 1 — servidor de datos (TCP):**

```bash
npm start
```

**Terminal 2 — bridge / servidor web:**

```bash
node web_server.js
```

**Abrir en el navegador:**

```
http://localhost:3000
```

Una vez adentro podés:

- Navegar entre **Libros**, **Autores** y **Editoriales** desde el sidebar
- Usar la **barra de búsqueda** para filtrar por texto en tiempo real
- Filtrar por género / nacionalidad / país desde el selector desplegable
- Ordenar las tablas por nombre, título o año
- Hacer clic en cualquier fila para ver el detalle en el **drawer lateral**
- Crear un registro nuevo con el botón **"+"** (o la tecla `N`)
- Editar un registro con el botón de lápiz o desde el drawer
- Eliminar uno o varios registros a la vez (seleccioná con el checkbox y usá la barra de acciones masivas)

---

### Opción B — Cliente de consola

Para interactuar con el servidor TCP directamente (sin el navegador). Solo necesitás la Terminal 1 con `npm start` corriendo, y luego en una segunda terminal:

```bash
node client.js
```

Ofrece un menú numerado (1–16) con todas las operaciones disponibles:

```
=== api de gestión de biblioteca ===
--- Libros ---
1.  OBTENER LIBROS
2.  AGREGAR LIBRO
3.  ACTUALIZAR LIBRO
4.  ELIMINAR LIBRO
5.  BUSCAR LIBROS POR TÍTULO
6.  BUSCAR LIBROS POR ID DE AUTOR
--- Autores ---
7.  OBTENER AUTORES
8.  AGREGAR AUTOR
9.  ACTUALIZAR AUTOR
10. ELIMINAR AUTOR
11. BUSCAR AUTORES POR NOMBRE
12. BUSCAR AUTORES POR NACIONALIDAD
--- Editoriales ---
13. OBTENER EDITORIALES
14. AGREGAR EDITORIAL
15. ACTUALIZAR EDITORIAL
16. ELIMINAR EDITORIAL
--------------------
0.  SALIR
```

---

## Referencia de comandos TCP

Todos los comandos se envían por TCP. Las respuestas son siempre JSON con la forma `{ status, data | message }`.

### Libros

#### OBTENER LIBROS
```
OBTENER LIBROS
```
```json
{
  "status": "success",
  "data": [
    {
      "id": "a1b2c3d4-0001-0001-0001-000000000001",
      "title": "Mujeres que corren con los lobos",
      "authorId": "a1b2c3d4-0002-0002-0002-000000000001",
      "publisherId": "a1b2c3d4-0003-0003-0003-000000000001",
      "year": 1992,
      "genre": "Psicología"
    }
  ]
}
```

#### AGREGAR LIBRO
El servidor recibe `authorName` y `publisherName`. Si no existen, los crea automáticamente.
```
AGREGAR LIBRO {"title":"Cien años de soledad","authorName":"Gabriel García Márquez","publisherName":"Sudamericana","year":1967,"genre":"Novela"}
```
```json
{
  "status": "success",
  "data": {
    "book": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Cien años de soledad",
      "authorId": "550e8400-e29b-41d4-a716-446655440001",
      "publisherId": "550e8400-e29b-41d4-a716-446655440002",
      "year": 1967,
      "genre": "Novela"
    },
    "author": { "id": "550e8400-e29b-41d4-a716-446655440001", "name": "Gabriel García Márquez", "nationality": "Sin especificar" },
    "publisher": { "id": "550e8400-e29b-41d4-a716-446655440002", "name": "Sudamericana", "country": "Sin especificar" }
  }
}
```

---

##  Aprendizajes clave

**TCP vs HTTP.** Son dos cosas distintas en capas distintas — HTTP es una convención construida sobre TCP. Diseñar el bridge hizo tangible algo que antes era solo teoría: el navegador no puede hablar "a secas" con cualquier proceso que escuche en un puerto; necesita el protocolo correcto.

**Modularización sin bundler.** Dividir el JS en cuatro archivos que se cargan en orden me hizo entender por qué existe el concepto de módulo — y por qué el orden de los `<script>` importa cuando no hay un bundler que lo resuelva.

**Delegación de eventos en el DOM.** Cuando el `innerHTML` de una tabla se reemplaza en cada render, los listeners individuales desaparecen. Escuchar en el `<tbody>` que nunca se destruye (solo cambia su contenido) resuelve el problema de forma elegante.

**Estado global explícito.** Sin `useState` ni Signals, el estado vive en un objeto plano. Eso obliga a ser intencional: sabés exactamente dónde está cada dato y cuándo se actualiza.

---

**Aylén Frísoli** · [aylen@trece.ar](mailto:aylen@trece.ar)
