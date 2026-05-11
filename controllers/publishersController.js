// controlador de editoriales: recibe los datos del servidor, los valida y llama al modelo

const publishersModel = require('../models/publishersModel');
const responseFormatter = require('../views/responseFormatter');

function getPublishers() {
  try {
    const publishers = publishersModel.getAllPublishers();
    return responseFormatter.formatSuccess(publishers);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function addPublisher(data) {
  if (!data.name)    return responseFormatter.formatError('falta el campo obligatorio: nombre');
  if (!data.country) return responseFormatter.formatError('falta el campo obligatorio: país');

  try {
    const newPublisher = publishersModel.addPublisher(data);
    return responseFormatter.formatSuccess(newPublisher);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function updatePublisher(data) {
  if (!data.id)      return responseFormatter.formatError('falta el campo obligatorio: id');
  if (!data.name)    return responseFormatter.formatError('falta el campo obligatorio: nombre');
  if (!data.country) return responseFormatter.formatError('falta el campo obligatorio: país');

  try {
    const updated = publishersModel.updatePublisher(data.id, { name: data.name, country: data.country });
    return responseFormatter.formatSuccess(updated);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

function deletePublisher(id) {
  if (!id || id.trim() === '') {
    return responseFormatter.formatError('el id de la editorial es obligatorio');
  }
  try {
    const deleted = publishersModel.deletePublisher(id.trim());
    return responseFormatter.formatSuccess(deleted);
  } catch (err) {
    return responseFormatter.formatError(err.message);
  }
}

module.exports = { getPublishers, addPublisher, updatePublisher, deletePublisher };
