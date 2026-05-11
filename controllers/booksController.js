// controlador de libros: recibe los datos del servidor, los valida y llama al modelo

const booksModel = require('../models/booksModel');
const authorsModel = require('../models/authorsModel');
const publishersModel = require('../models/publishersModel');
const responseFormatter = require('../views/responseFormatter');

// Centralised here because addBook and updateBook share this lookup-or-create
// contract — duplicating it would risk the two diverging silently.
function resolveAuthorAndPublisher(authorName, publisherName) {
  let author = authorsModel.findByName(authorName);
  if (!author) author = authorsModel.addAuthor({ name: authorName, nationality: 'Sin especificar' });

  let publisher = publishersModel.findByName(publisherName);
  if (!publisher) publisher = publishersModel.addPublisher({ name: publisherName, country: 'Sin especificar' });

  return { author, publisher };
}

function getBooks() {
  try {
    const books = booksModel.getAllBooks();
    return responseFormatter.formatSuccess(books);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function addBook(data) {
  if (!data.title)         return responseFormatter.formatError('falta el campo obligatorio: título');
  if (!data.authorName)    return responseFormatter.formatError('falta el campo obligatorio: nombre del autor');
  if (!data.publisherName) return responseFormatter.formatError('falta el campo obligatorio: nombre de la editorial');
  if (!data.year)          return responseFormatter.formatError('falta el campo obligatorio: año');
  if (!data.genre)         return responseFormatter.formatError('falta el campo obligatorio: género');

  try {
    const { author, publisher } = resolveAuthorAndPublisher(data.authorName, data.publisherName);

    const bookData = {
      title:       data.title,
      authorId:    author.id,
      publisherId: publisher.id,
      year:        data.year,
      genre:       data.genre
    };

    const newBook = booksModel.addBook(bookData);
    // devuelvo el libro junto con el autor y la editorial para que el cliente tenga el contexto completo
    return responseFormatter.formatSuccess({ book: newBook, author, publisher });
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function searchByTitle(title) {
  if (!title || title.trim() === '') {
    return responseFormatter.formatError('el término de búsqueda por título es obligatorio');
  }
  try {
    const results = booksModel.searchByTitle(title.trim());
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function searchByAuthor(authorId) {
  if (!authorId || authorId.trim() === '') {
    return responseFormatter.formatError('el id del autor es obligatorio');
  }
  try {
    const results = booksModel.searchByAuthor(authorId.trim());
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function updateBook(data) {
  if (!data.id)            return responseFormatter.formatError('falta el campo obligatorio: id');
  if (!data.title)         return responseFormatter.formatError('falta el campo obligatorio: título');
  if (!data.authorName)    return responseFormatter.formatError('falta el campo obligatorio: nombre del autor');
  if (!data.publisherName) return responseFormatter.formatError('falta el campo obligatorio: nombre de la editorial');
  if (!data.year)          return responseFormatter.formatError('falta el campo obligatorio: año');
  if (!data.genre)         return responseFormatter.formatError('falta el campo obligatorio: género');

  try {
    const { author, publisher } = resolveAuthorAndPublisher(data.authorName, data.publisherName);

    const bookData = {
      title:       data.title,
      authorId:    author.id,
      publisherId: publisher.id,
      year:        data.year,
      genre:       data.genre
    };

    const updated = booksModel.updateBook(data.id, bookData);
    return responseFormatter.formatSuccess(updated);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function deleteBook(id) {
  if (!id || id.trim() === '') {
    return responseFormatter.formatError('el id del libro es obligatorio');
  }
  try {
    const deleted = booksModel.deleteBook(id.trim());
    return responseFormatter.formatSuccess(deleted);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

module.exports = { getBooks, addBook, searchByTitle, searchByAuthor, updateBook, deleteBook };
