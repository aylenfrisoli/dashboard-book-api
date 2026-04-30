# API de Gestión de Biblioteca | Proyecto Integrador

Soy **Aylén Frísoli**, desarrolladora en formación. Este repositorio contiene mi Trabajo Integrador Backend Módulo 2: Fundamentos de NodeJS en **ADA ITW**. El proyecto se centra en la creación de un servidor de bajo nivel para entender los fundamentos de la comunicación en red y la arquitectura de aplicaciones.

## Propósito del Proyecto

El objetivo principal fue construir una herramienta para gestionar libros, autores y editoriales, profundizando en conceptos fundamentales que usualmente quedan ocultos tras los frameworks modernos:

- **Comunicación de Bajo Nivel:** Implementación de un servidor TCP puro (Capa 4 del modelo OSI) mediante el módulo nativo `net` de Node.js, prescindiendo de la capa HTTP.
- **Arquitectura Profesional:** Aplicación del patrón **MVC (Modelo-Vista-Controlador)** para garantizar la separación de responsabilidades.
- **Persistencia de Datos:** Gestión de una base de datos local basada en archivos JSON con el módulo `fs`.

## Tecnologías Utilizadas

- **Node.js** — Entorno de ejecución
- **Módulo `net`** — Servidor y cliente TCP (nativo)
- **Módulo `fs`** — Lectura y escritura de archivos (nativo)
- **Módulo `path` y `readline`** — Manejo de rutas e interfaz de usuario (nativo)
- **`uuid`** — Generación de identificadores únicos

## Estructura del Proyecto

```
book-api/
├── controllers/
│   ├── booksController.js
│   ├── authorsController.js
│   └── publishersController.js
├── models/
│   ├── booksModel.js
│   ├── authorsModel.js
│   └── publishersModel.js
├── views/
│   └── responseFormatter.js
├── data/
│   ├── books.json
│   ├── authors.json
│   └── publishers.json
├── server.js
├── client.js
└── package.json
```

## Cómo ejecutar el proyecto

### 1. Instalar dependencias

```bash
npm install
```

### 2. Iniciar el servidor (Terminal 1)

```bash
npm start
```

### 3. Conectar el cliente (Terminal 2)

```bash
node client.js
```

Al conectarse, el cliente muestra el siguiente menú interactivo:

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

Escribí el número de la opción y presioná **Enter**.

---

## Comandos y respuestas esperadas

Todos los comandos se envían desde el cliente al servidor por TCP. Las respuestas son siempre JSON.

### OBTENER LIBROS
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

### AGREGAR LIBRO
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

### BUSCAR LIBROS TITULO
Búsqueda parcial, sin distinguir mayúsculas.
```
BUSCAR LIBROS TITULO lobos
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

### BUSCAR LIBROS AUTOR
Búsqueda exacta por UUID del autor.
```
BUSCAR LIBROS AUTOR a1b2c3d4-0002-0002-0002-000000000001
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

### ACTUALIZAR LIBRO
```
ACTUALIZAR LIBRO {"id":"a1b2c3d4-0001-0001-0001-000000000001","title":"Mujeres que corren con los lobos","authorName":"Clarissa Pinkola Estés","publisherName":"Ballantine Books","year":1992,"genre":"Psicología y mitología"}
```
```json
{
  "status": "success",
  "data": {
    "id": "a1b2c3d4-0001-0001-0001-000000000001",
    "title": "Mujeres que corren con los lobos",
    "authorId": "a1b2c3d4-0002-0002-0002-000000000001",
    "publisherId": "a1b2c3d4-0003-0003-0003-000000000001",
    "year": 1992,
    "genre": "Psicología y mitología"
  }
}
```

### ELIMINAR LIBRO
```
ELIMINAR LIBRO a1b2c3d4-0001-0001-0001-000000000001
```
```json
{
  "status": "success",
  "data": {
    "id": "a1b2c3d4-0001-0001-0001-000000000001",
    "title": "Mujeres que corren con los lobos",
    "authorId": "a1b2c3d4-0002-0002-0002-000000000001",
    "publisherId": "a1b2c3d4-0003-0003-0003-000000000001",
    "year": 1992,
    "genre": "Psicología"
  }
}
```

---

### OBTENER AUTORES
```
OBTENER AUTORES
```
```json
{
  "status": "success",
  "data": [
    { "id": "a1b2c3d4-0002-0002-0002-000000000001", "name": "Clarissa Pinkola Estés", "nationality": "Americana" }
  ]
}
```

### AGREGAR AUTOR
```
AGREGAR AUTOR {"name":"Gabriel García Márquez","nationality":"Colombiana"}
```
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "Gabriel García Márquez",
    "nationality": "Colombiana"
  }
}
```

### BUSCAR AUTORES NOMBRE
```
BUSCAR AUTORES NOMBRE Tolle
```
```json
{
  "status": "success",
  "data": [
    { "id": "a1b2c3d4-0002-0002-0002-000000000002", "name": "Eckhart Tolle", "nationality": "Alemana" }
  ]
}
```

### BUSCAR AUTORES NACIONALIDAD
```
BUSCAR AUTORES NACIONALIDAD Americana
```
```json
{
  "status": "success",
  "data": [
    { "id": "a1b2c3d4-0002-0002-0002-000000000001", "name": "Clarissa Pinkola Estés", "nationality": "Americana" },
    { "id": "a1b2c3d4-0002-0002-0002-000000000003", "name": "Timothy Ferriss", "nationality": "Americana" }
  ]
}
```

### ACTUALIZAR AUTOR
```
ACTUALIZAR AUTOR {"id":"a1b2c3d4-0002-0002-0002-000000000002","name":"Eckhart Tolle","nationality":"Alemán-Canadiense"}
```
```json
{
  "status": "success",
  "data": { "id": "a1b2c3d4-0002-0002-0002-000000000002", "name": "Eckhart Tolle", "nationality": "Alemán-Canadiense" }
}
```

### ELIMINAR AUTOR
```
ELIMINAR AUTOR a1b2c3d4-0002-0002-0002-000000000002
```
```json
{
  "status": "success",
  "data": { "id": "a1b2c3d4-0002-0002-0002-000000000002", "name": "Eckhart Tolle", "nationality": "Alemana" }
}
```

---

### OBTENER EDITORIALES
```
OBTENER EDITORIALES
```
```json
{
  "status": "success",
  "data": [
    { "id": "a1b2c3d4-0003-0003-0003-000000000001", "name": "Ballantine Books", "country": "USA" }
  ]
}
```

### AGREGAR EDITORIAL
```
AGREGAR EDITORIAL {"name":"Planeta","country":"Argentina"}
```
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "name": "Planeta",
    "country": "Argentina"
  }
}
```

### ACTUALIZAR EDITORIAL
```
ACTUALIZAR EDITORIAL {"id":"a1b2c3d4-0003-0003-0003-000000000006","name":"Planeta","country":"España"}
```
```json
{
  "status": "success",
  "data": { "id": "a1b2c3d4-0003-0003-0003-000000000006", "name": "Planeta", "country": "España" }
}
```

### ELIMINAR EDITORIAL
```
ELIMINAR EDITORIAL a1b2c3d4-0003-0003-0003-000000000006
```
```json
{
  "status": "success",
  "data": { "id": "a1b2c3d4-0003-0003-0003-000000000006", "name": "Planeta", "country": "Argentina" }
}
```

---

### Ejemplo de error — campo faltante
```
AGREGAR LIBRO {"title":"Sin autor"}
```
```json
{
  "status": "error",
  "message": "falta el campo obligatorio: nombre del autor"
}
```

---

**Aylén Frísoli** · [aylen@trece.ar](mailto:aylen@trece.ar) · [GitHub](https://github.com/aylenfrisoli) · [LinkedIn](https://linkedin.com/in/aylen-frisoli)