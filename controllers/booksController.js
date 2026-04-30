// controlador de libros: recibe los datos del servidor, los valida y llama al modelo

const booksModel = require('../models/booksModel');
const authorsModel = require('../models/authorsModel');
const publishersModel = require('../models/publishersModel');
const responseFormatter = require('../views/responseFormatter');

// obtiene todos los libros y devuelve la respuesta formateada
function getBooks() {
  try {
    // llama al modelo para obtener los libros y devuelve la respuesta formateada
    const books = booksModel.getAllBooks();
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(books);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida los campos obligatorios, resuelve autor y editorial por nombre, y guarda el libro
function addBook(data) {
  // valida que los campos obligatorios estén presentes
  if (!data.title) return responseFormatter.formatError('falta el campo obligatorio: título');
  // valida que el campo nombre del autor esté presente
  if (!data.authorName) return responseFormatter.formatError('falta el campo obligatorio: nombre del autor');
  // valida que el campo nombre de la editorial esté presente
  if (!data.publisherName) return responseFormatter.formatError('falta el campo obligatorio: nombre de la editorial');
  // valida que el campo año esté presente
  if (!data.year) return responseFormatter.formatError('falta el campo obligatorio: año');
  // valida que el campo género esté presente
  if (!data.genre) return responseFormatter.formatError('falta el campo obligatorio: género');

  try {
    // busco el autor por nombre, si no existe lo creo con datos por defecto
    let author = authorsModel.findByName(data.authorName);
    if (!author) {
      author = authorsModel.addAuthor({ name: data.authorName, nationality: 'Sin especificar' });
    }

    // busco la editorial por nombre, si no existe la creo con datos por defecto
    let publisher = publishersModel.findByName(data.publisherName);
    if (!publisher) {
      publisher = publishersModel.addPublisher({ name: data.publisherName, country: 'Sin especificar' });
    }

    // armo el objeto del libro con los ids resueltos
    const bookData = {
      title: data.title,
      authorId: author.id,
      publisherId: publisher.id,
      year: data.year,
      genre: data.genre
    };

    // llama al modelo para agregar el nuevo libro
    const newBook = booksModel.addBook(bookData);

    // devuelvo el libro junto con el autor y la editorial para que el cliente tenga el contexto completo
    return responseFormatter.formatSuccess({ book: newBook, author: author, publisher: publisher });
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// busca libros por título y devuelve los resultados
function searchByTitle(title) {
  // valida que el término de búsqueda no esté vacío
  if (!title || title.trim() === '') {
    // si el término de búsqueda es inválido, devuelve un error formateado
    return responseFormatter.formatError('el término de búsqueda por título es obligatorio');
  }
  try {
    // llama al modelo para buscar libros por título y devuelve la respuesta formateada
    const results = booksModel.searchByTitle(title.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// busca libros de un autor por su id y devuelve los resultados
function searchByAuthor(authorId) {
  // valida que el id del autor no esté vacío
  if (!authorId || authorId.trim() === '') {
    // si el id es inválido, devuelve un error formateado
    return responseFormatter.formatError('el id del autor es obligatorio');
  }
  try {
    // llama al modelo para buscar libros por id del autor y devuelve la respuesta formateada
    const results = booksModel.searchByAuthor(authorId.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida los campos obligatorios, resuelve autor y editorial por nombre, y actualiza el libro
function updateBook(data) {
  // valida que los campos obligatorios estén presentes
  if (!data.id) return responseFormatter.formatError('falta el campo obligatorio: id');
  // valida que el campo título esté presente
  if (!data.title) return responseFormatter.formatError('falta el campo obligatorio: título');
  // valida que el campo nombre del autor esté presente
  if (!data.authorName) return responseFormatter.formatError('falta el campo obligatorio: nombre del autor');
  // valida que el campo nombre de la editorial esté presente
  if (!data.publisherName) return responseFormatter.formatError('falta el campo obligatorio: nombre de la editorial');
  // valida que el campo año esté presente
  if (!data.year) return responseFormatter.formatError('falta el campo obligatorio: año');
  // valida que el campo género esté presente
  if (!data.genre) return responseFormatter.formatError('falta el campo obligatorio: género');

  try {
    // busco el autor por nombre, si no existe lo creo con datos por defecto
    let author = authorsModel.findByName(data.authorName);
    if (!author) {
      author = authorsModel.addAuthor({ name: data.authorName, nationality: 'Sin especificar' });
    }

    // busco la editorial por nombre, si no existe la creo con datos por defecto
    let publisher = publishersModel.findByName(data.publisherName);
    if (!publisher) {
      publisher = publishersModel.addPublisher({ name: data.publisherName, country: 'Sin especificar' });
    }

    // armo el objeto con los nuevos datos del libro usando los ids resueltos
    const bookData = {
      title: data.title,
      authorId: author.id,
      publisherId: publisher.id,
      year: data.year,
      genre: data.genre
    };

    // llama al modelo para actualizar el libro y devuelve la respuesta formateada
    const updated = booksModel.updateBook(data.id, bookData);
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(updated);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida el id recibido y elimina el libro correspondiente
function deleteBook(id) {
  if (!id || id.trim() === '') {
    // si el id es inválido, devuelve un error formateado
    return responseFormatter.formatError('el id del libro es obligatorio');
  }
  try {
    // llama al modelo para eliminar el libro y devuelve la respuesta formateada
    const deleted = booksModel.deleteBook(id.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(deleted);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// exporta las funciones del controlador para que puedan ser utilizadas por el router
module.exports = { getBooks, addBook, searchByTitle, searchByAuthor, updateBook, deleteBook };
