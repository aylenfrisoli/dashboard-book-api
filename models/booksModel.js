// modelo de libros: lee y escribe el archivo books.json

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// armo la ruta al archivo de libros
const BOOKS_FILE = path.join(__dirname, '..', 'data', 'books.json');

// lee el archivo y devuelve el array de libros
function readBooks() {
  const fileContent = fs.readFileSync(BOOKS_FILE, 'utf8');
  return JSON.parse(fileContent);
}

// guarda el array actualizado en el archivo
function writeBooks(books) {
  // convierto a JSON 
  const jsonString = JSON.stringify(books, null, 2);
  fs.writeFileSync(BOOKS_FILE, jsonString, 'utf8');
}

// devuelve todos los libros guardados
function getAllBooks() {
  try {
    return readBooks();
  } catch (err) {
    throw new Error('no se pudo leer el archivo de libros: ' + err.message);
  }
}

// crea un libro nuevo con un id único y lo guarda
function addBook(data) {
  try {
    const books = readBooks();
    // genero un id único y lo combino con los datos recibidos
    const newBook = { id: uuidv4(), ...data };
    books.push(newBook);
    writeBooks(books);
    return newBook;
  } catch (err) {
    throw new Error('no se pudo agregar el libro: ' + err.message);
  }
}

// busca libros cuyo título contenga el texto recibido
function searchByTitle(title) {
  try {
    const books = readBooks();
    return books.filter(function(book) {
      return book.title.toLowerCase().includes(title.toLowerCase());
    });
  } catch (err) {
    throw new Error('no se pudo buscar libros por título: ' + err.message);
  }
}

// devuelve todos los libros de un autor según su id
function searchByAuthor(authorId) {
  try {
    const books = readBooks();
    return books.filter(function(book) {
      return book.authorId === authorId;
    });
  } catch (err) {
    throw new Error('no se pudo buscar libros por autor: ' + err.message);
  }
}

// busca el libro por id, reemplaza sus datos y guarda el archivo
function updateBook(id, data) {
  try {
    const books = readBooks();
    // busco la posición del libro en el array
    const index = books.findIndex(function(book) { return book.id === id; });
    if (index === -1) {
      throw new Error('no se encontró un libro con ese id');
    }
    // reemplazo el libro manteniendo el mismo id
    books[index] = { id: id, ...data };
    writeBooks(books);
    return books[index];
  } catch (err) {
    throw new Error('no se pudo actualizar el libro: ' + err.message);
  }
}

// busca el libro por id, lo elimina del array y guarda el archivo
function deleteBook(id) {
  try {
    const books = readBooks();
    const index = books.findIndex(function(book) { return book.id === id; });
    if (index === -1) {
      throw new Error('no se encontró un libro con ese id');
    }
    // saco el libro del array y guardo el que eliminé para devolverlo
    const deleted = books.splice(index, 1)[0];
    writeBooks(books);
    return deleted;
  } catch (err) {
    throw new Error('no se pudo eliminar el libro: ' + err.message);
  }
}
// exporto las funciones para que el controlador las use
module.exports = { getAllBooks, addBook, searchByTitle, searchByAuthor, updateBook, deleteBook };
