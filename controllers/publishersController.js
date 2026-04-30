// controlador de editoriales: recibe los datos del servidor, los valida y llama al modelo

const publishersModel = require('../models/publishersModel');
const responseFormatter = require('../views/responseFormatter');

// obtiene todas las editoriales y devuelve la respuesta formateada
function getPublishers() {
  try {
    // llama al modelo para obtener las editoriales y devuelve la respuesta formateada
    const publishers = publishersModel.getAllPublishers();
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(publishers);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida los campos obligatorios y guarda la editorial nueva
function addPublisher(data) {
  // valida que los campos obligatorios estén presentes
  if (!data.name) return responseFormatter.formatError('falta el campo obligatorio: nombre');
  // valida que el campo país esté presente
  if (!data.country) return responseFormatter.formatError('falta el campo obligatorio: país');

  try {
    // llama al modelo para agregar la nueva editorial y devuelve la respuesta formateada
    const newPublisher = publishersModel.addPublisher(data);
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(newPublisher);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida los campos obligatorios y actualiza la editorial
function updatePublisher(data) {
  // valida que los campos obligatorios estén presentes
  if (!data.id) return responseFormatter.formatError('falta el campo obligatorio: id');
  // valida que el campo nombre esté presente
  if (!data.name) return responseFormatter.formatError('falta el campo obligatorio: nombre');
  // valida que el campo país esté presente
  if (!data.country) return responseFormatter.formatError('falta el campo obligatorio: país');

  try {
    // llama al modelo para actualizar la editorial y devuelve la respuesta formateada
    const updated = publishersModel.updatePublisher(data.id, { name: data.name, country: data.country });
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(updated);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// valida el id recibido y elimina la editorial correspondiente
function deletePublisher(id) {
  if (!id || id.trim() === '') {
    // si el id es inválido, devuelve un error formateado
    return responseFormatter.formatError('el id de la editorial es obligatorio');
  }
  try {
    // llama al modelo para eliminar la editorial y devuelve la respuesta formateada
    const deleted = publishersModel.deletePublisher(id.trim());
    // formatea la respuesta con el formato de éxito
    return responseFormatter.formatSuccess(deleted);
  } catch (err) {
    // si ocurre un error, formatea la respuesta con el formato de error
    return responseFormatter.formatError(err.message);
  }
}

// exporta las funciones del controlador para que puedan ser utilizadas por el router
module.exports = { getPublishers, addPublisher, updatePublisher, deletePublisher };
