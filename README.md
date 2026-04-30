# API de Gestión de Biblioteca | Proyecto Integrador

¡Hola! Soy **Aylén Frísoli**, desarrolladora en formación. Este repositorio contiene mi Trabajo Integrador Backend Módulo 2: Fundamentos de NodeJS en **ADA ITW**. El proyecto se centra en la creación de un servidor de bajo nivel para entender los fundamentos de la comunicación en red y la arquitectura de aplicaciones.

## 🎯 Propósito del Proyecto

El objetivo principal fue construir una herramienta robusta para gestionar libros, autores y editoriales, profundizando en conceptos fundamentales que usualmente quedan ocultos tras los frameworks modernos:

- **Comunicación de Bajo Nivel:** Implementación de un servidor TCP puro (Capa 4 del modelo OSI) mediante el módulo nativo `net` de Node.js, prescindiendo de la capa HTTP para profundizar en el manejo de sockets.
- **Arquitectura Profesional:** Aplicación del patrón **MVC (Modelo-Vista-Controlador)** para garantizar la escalabilidad, el orden y la separación de responsabilidades.
- **Persistencia de Datos:** Gestión de una base de datos local basada en archivos JSON con operaciones de lectura y escritura asíncronas mediante el módulo `fs`.

## 🛠️ Tecnologías Utilizadas

Construido íntegramente con **Node.js** y sus módulos nativos, demostrando la capacidad de resolver problemas complejos sin dependencias externas pesadas:

- **Node.js** — Entorno de ejecución.
- **Módulo `net`** — Servidor y cliente TCP (nativo).
- **Módulo `fs`** — Lectura y escritura de archivos (nativo).
- **Módulo `path` y `readline`** — Manejo de rutas e interfaz de usuario (nativo).
- **`uuid`** — Generación de identificadores únicos para los registros.

## 📂 Arquitectura del Proyecto

La estructura sigue una organización modular CommonJS para facilitar el mantenimiento:

```text
book-api/
├── controllers/           ← Lógica de negocio (qué hacer con los datos)
│   ├── booksController.js
│   ├── authorsController.js
│   └── publishersController.js
├── models/                ← Acceso a datos (CRUD en archivos JSON)
│   ├── booksModel.js
│   ├── authorsModel.js
│   └── publishersModel.js
├── views/                 ← Presentación (formateo de respuestas)
│   └── responseFormatter.js
├── data/                  ← Base de datos local (archivos .json)
├── server.js              ← Entrada del servidor (Escucha en puerto 8080)
├── client.js              ← Interfaz de terminal para el usuario
└── package.json           ← Configuración y scripts
```

## 🚀 Cómo ejecutar el proyecto

### 1. Clonar o descargar el repositorio

```bash
git clone <url-del-repositorio>
cd book-api
```

### 2. Instalar dependencias

El proyecto solo requiere el paquete `uuid`. Instalarlo con:

```bash
npm install
```

### 3. Iniciar el servidor

Abrir una terminal y ejecutar:

```bash
npm start
```

Si todo está bien, vas a ver:

```
server is listening on port 8080
waiting for clients to connect...
```

> El servidor queda corriendo y escucha conexiones en el puerto 8080. **No cerrar esta terminal.**

### 4. Conectar el cliente

Abrir **una segunda terminal** (con el servidor corriendo) y ejecutar:

```bash
node client.js
```

Vas a ver el menú interactivo:

```
connected to the server on port 8080

=== library management api ===
1. GET BOOKS
2. ADD BOOK
3. SEARCH BOOKS BY TITLE
4. SEARCH BOOKS BY AUTHOR ID
5. GET AUTHORS
6. ADD AUTHOR
7. SEARCH AUTHORS BY NAME
8. SEARCH AUTHORS BY NATIONALITY
9. GET PUBLISHERS
10. ADD PUBLISHER
0. EXIT
enter option number or command:
```

Escribí el número de la opción y presioná **Enter**.

---

## 📡 Ejemplos de comandos y respuestas esperadas

Estos son los comandos que el cliente envía al servidor (internamente, por el socket TCP) y las respuestas JSON que devuelve.

### GET BOOKS — obtener todos los libros
```
GET BOOKS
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

### ADD BOOK — agregar un libro nuevo
```
ADD BOOK {"title":"Cien años de soledad","authorId":"a1b2c3d4-0002-0002-0002-000000000001","publisherId":"a1b2c3d4-0003-0003-0003-000000000001","year":1967,"genre":"Novela"}
```
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Cien años de soledad",
    "authorId": "a1b2c3d4-0002-0002-0002-000000000001",
    "publisherId": "a1b2c3d4-0003-0003-0003-000000000001",
    "year": 1967,
    "genre": "Novela"
  }
}
```

### SEARCH BOOKS TITLE — buscar libros por título
```
SEARCH BOOKS TITLE lobos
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

### SEARCH BOOKS AUTHOR — buscar libros por id de autor
```
SEARCH BOOKS AUTHOR a1b2c3d4-0002-0002-0002-000000000001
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

### GET AUTHORS — obtener todos los autores
```
GET AUTHORS
```
```json
{
  "status": "success",
  "data": [
    {
      "id": "a1b2c3d4-0002-0002-0002-000000000001",
      "name": "Clarissa Pinkola Estés",
      "nationality": "Americana"
    }
  ]
}
```

### ADD AUTHOR — agregar un autor nuevo
```
ADD AUTHOR {"name":"Gabriel García Márquez","nationality":"Colombiana"}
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

### SEARCH AUTHORS NAME — buscar autores por nombre
```
SEARCH AUTHORS NAME Tolle
```
```json
{
  "status": "success",
  "data": [
    {
      "id": "a1b2c3d4-0002-0002-0002-000000000002",
      "name": "Eckhart Tolle",
      "nationality": "Alemana"
    }
  ]
}
```

### SEARCH AUTHORS NATIONALITY — buscar autores por nacionalidad
```
SEARCH AUTHORS NATIONALITY Americana
```
```json
{
  "status": "success",
  "data": [
    { "id": "a1b2c3d4-0002-0002-0002-000000000001", "name": "Clarissa Pinkola Estés", "nationality": "Americana" },
    { "id": "a1b2c3d4-0002-0002-0002-000000000003", "name": "Timothy Ferriss", "nationality": "Americana" },
    { "id": "a1b2c3d4-0002-0002-0002-000000000004", "name": "Julia Cameron", "nationality": "Americana" },
    { "id": "a1b2c3d4-0002-0002-0002-000000000005", "name": "Joe Dispenza", "nationality": "Americana" }
  ]
}
```

### GET PUBLISHERS — obtener todas las editoriales
```
GET PUBLISHERS
```
```json
{
  "status": "success",
  "data": [
    {
      "id": "a1b2c3d4-0003-0003-0003-000000000001",
      "name": "Ballantine Books",
      "country": "USA"
    }
  ]
}
```

### ADD PUBLISHER — agregar una editorial nueva
```
ADD PUBLISHER {"name":"Planeta","country":"Argentina"}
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

### Ejemplo de error — campo faltante
```
ADD BOOK {"title":"Sin autor"}
```
```json
{
  "status": "error",
  "message": "missing required field: authorId"
}
```

---