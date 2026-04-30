// controlador de autores: recibe los datos del servidor, los valida y llama al modelo

const authorsModel = require('../models/authorsModel');
const responseFormatter = require('../views/responseFormatter');

// obtiene todos los autores y devuelve la respuesta formateada
function getAuthors() {
  try {
    // llama al modelo para obtener los autores y devuelve la respuesta formateada
    const authors = authorsModel.getAllAuthors();
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(authors);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida los campos obligatorios y guarda el autor nuevo
function addAuthor(data) {
  // valida que los campos obligatorios estén presentes
  if (!data.name) return responseFormatter.formatError('falta el campo obligatorio: nombre');
  // valida que el campo nacionalidad esté presente
  if (!data.nationality) return responseFormatter.formatError('falta el campo obligatorio: nacionalidad');

  try {
    // llama al modelo para agregar el nuevo autor y devuelve la respuesta formateada
    const newAuthor = authorsModel.addAuthor(data);
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(newAuthor);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// busca autores por nombre y devuelve los resultados
function searchByName(name) {
  // valida que el término de búsqueda no esté vacío
  if (!name || name.trim() === '') {
    // si el término de búsqueda es inválido, devuelve un error formateado
    return responseFormatter.formatError('el término de búsqueda por nombre es obligatorio');
  }
  try {
    // llama al modelo para buscar autores por nombre y devuelve la respuesta formateada
    const results = authorsModel.searchByName(name.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// busca autores por nacionalidad y devuelve los resultados
function searchByNationality(nationality) {
  // valida que el término de búsqueda no esté vacío
  if (!nationality || nationality.trim() === '') {
    // si el término de búsqueda es inválido, devuelve un error formateado
    return responseFormatter.formatError('el término de búsqueda por nacionalidad es obligatorio');
  }
  try {
    // llama al modelo para buscar autores por nacionalidad y devuelve la respuesta formateada
    const results = authorsModel.searchByNationality(nationality.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(results);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida los campos obligatorios y actualiza el autor
function updateAuthor(data) {
  // valida que los campos obligatorios estén presentes
  if (!data.id) return responseFormatter.formatError('falta el campo obligatorio: id');
  // valida que el campo nombre esté presente
  if (!data.name) return responseFormatter.formatError('falta el campo obligatorio: nombre');
  // valida que el campo nacionalidad esté presente
  if (!data.nationality) return responseFormatter.formatError('falta el campo obligatorio: nacionalidad');

  try {
    // llama al modelo para actualizar el autor y devuelve la respuesta formateada
    const updated = authorsModel.updateAuthor(data.id, { name: data.name, nationality: data.nationality });
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(updated);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida el id recibido y elimina el autor correspondiente
function deleteAuthor(id) {
  if (!id || id.trim() === '') {
    // si el id es inválido, devuelve un error formateado
    return responseFormatter.formatError('el id del autor es obligatorio');
  }
  try {
    // llama al modelo para eliminar el autor y devuelve la respuesta formateada
    const deleted = authorsModel.deleteAuthor(id.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(deleted);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}
// exporta las funciones del controlador para que puedan ser utilizadas por el router
module.exports = { getAuthors, addAuthor, searchByName, searchByNationality, updateAuthor, deleteAuthor };
