// controlador de autores: recibe los datos del servidor, los valida y llama al modelo

const authorsModel = require('../models/authorsModel');
const responseFormatter = require('../views/responseFormatter');

function getAuthors() {
  try {
    const authors = authorsModel.getAllAuthors();
    return responseFormatter.formatSuccess(authors);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function addAuthor(data) {
  if (!data.name)        return responseFormatter.formatError('falta el campo obligatorio: nombre');
  if (!data.nationality) return responseFormatter.formatError('falta el campo obligatorio: nacionalidad');

  try {
    const newAuthor = authorsModel.addAuthor(data);
    return responseFormatter.formatSuccess(newAuthor);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function searchByName(name) {
  if (!name || name.trim() === '') {
    return responseFormatter.formatError('el término de búsqueda por nombre es obligatorio');
  }
  try {
    const results = authorsModel.searchByName(name.trim());
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function searchByNationality(nationality) {
  if (!nationality || nationality.trim() === '') {
    return responseFormatter.formatError('el término de búsqueda por nacionalidad es obligatorio');
  }
  try {
    const results = authorsModel.searchByNationality(nationality.trim());
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function updateAuthor(data) {
  if (!data.id)          return responseFormatter.formatError('falta el campo obligatorio: id');
  if (!data.name)        return responseFormatter.formatError('falta el campo obligatorio: nombre');
  if (!data.nationality) return responseFormatter.formatError('falta el campo obligatorio: nacionalidad');

  try {
    const updated = authorsModel.updateAuthor(data.id, { name: data.name, nationality: data.nationality });
    return responseFormatter.formatSuccess(updated);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function deleteAuthor(id) {
  if (!id || id.trim() === '') {
    return responseFormatter.formatError('el id del autor es obligatorio');
  }
  try {
    const deleted = authorsModel.deleteAuthor(id.trim());
    return responseFormatter.formatSuccess(deleted);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

module.exports = { getAuthors, addAuthor, searchByName, searchByNationality, updateAuthor, deleteAuthor };
