// modelo de editoriales: lee y escribe el archivo publishers.json

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// armo la ruta al archivo de editoriales
const PUBLISHERS_FILE = path.join(__dirname, '..', 'data', 'publishers.json');

// lee el archivo y devuelve el array de editoriales
function readPublishers() {
  const fileContent = fs.readFileSync(PUBLISHERS_FILE, 'utf8');
  return JSON.parse(fileContent);
}

// guarda el array actualizado en el archivo
function writePublishers(publishers) {
  // convierto a JSON
  const jsonString = JSON.stringify(publishers, null, 2);
  fs.writeFileSync(PUBLISHERS_FILE, jsonString, 'utf8');
}

// devuelve todas las editoriales guardadas
function getAllPublishers() {
  try {
    return readPublishers();
  } catch (err) {
    throw new Error('no se pudo leer el archivo de editoriales: ' + err.message);
  }
}

// crea una editorial nueva con un id único y la guarda
function addPublisher(data) {
  try {
    const publishers = readPublishers();
    // genero un id único y lo combino con los datos recibidos
    const newPublisher = { id: uuidv4(), ...data };
    publishers.push(newPublisher);
    writePublishers(publishers);
    return newPublisher;
  } catch (err) {
    throw new Error('no se pudo agregar la editorial: ' + err.message);
  }
}

// busca una editorial cuyo nombre coincida exactamente, devuelve el objeto o null si no existe
function findByName(name) {
  try {
    const publishers = readPublishers();
    const found = publishers.find(function(publisher) {
      return publisher.name.toLowerCase() === name.toLowerCase();
    });
    return found || null;
  } catch (err) {
    throw new Error('no se pudo buscar la editorial por nombre: ' + err.message);
  }
}

// busca la editorial por id, reemplaza sus datos y guarda el archivo
function updatePublisher(id, data) {
  try {
    const publishers = readPublishers();
    // busco la posición de la editorial en el array
    const index = publishers.findIndex(function(publisher) { return publisher.id === id; });
    if (index === -1) {
      throw new Error('no se encontró una editorial con ese id');
    }
    // reemplazo la editorial manteniendo el mismo id
    publishers[index] = { id: id, ...data };
    writePublishers(publishers);
    return publishers[index];
  } catch (err) {
    throw new Error('no se pudo actualizar la editorial: ' + err.message);
  }
}

// busca la editorial por id, la elimina del array y guarda el archivo
function deletePublisher(id) {
  try {
    const publishers = readPublishers();
    const index = publishers.findIndex(function(publisher) { return publisher.id === id; });
    if (index === -1) {
      throw new Error('no se encontró una editorial con ese id');
    }
    // saco la editorial del array y guardo la que eliminé para devolverla
    const deleted = publishers.splice(index, 1)[0];
    writePublishers(publishers);
    return deleted;
  } catch (err) {
    throw new Error('no se pudo eliminar la editorial: ' + err.message);
  }
}

module.exports = { getAllPublishers, addPublisher, findByName, updatePublisher, deletePublisher };
