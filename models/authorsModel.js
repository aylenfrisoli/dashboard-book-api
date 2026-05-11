// modelo de autores: lee y escribe el archivo authors.json

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// armo la ruta al archivo de autores
const AUTHORS_FILE = path.join(__dirname, '..', 'data', 'authors.json');

// lee el archivo y devuelve el array de autores
function readAuthors() {
  const fileContent = fs.readFileSync(AUTHORS_FILE, 'utf8');
  return JSON.parse(fileContent);
}

// guarda el array actualizado en el archivo
function writeAuthors(authors) {
  // convierto a JSON
  const jsonString = JSON.stringify(authors, null, 2);
  fs.writeFileSync(AUTHORS_FILE, jsonString, 'utf8');
}

// devuelve todos los autores guardados
function getAllAuthors() {
  try {
    return readAuthors();
  } catch (err) {
    throw new Error('no se pudo leer el archivo de autores: ' + err.message);
  }
}

// crea un autor nuevo con un id único y lo guarda
function addAuthor(data) {
  try {
    const authors = readAuthors();
    // genero un id único y lo combino con los datos recibidos
    const newAuthor = { id: uuidv4(), ...data };
    authors.push(newAuthor);
    writeAuthors(authors);
    return newAuthor;
  } catch (err) {
    throw new Error('no se pudo agregar el autor: ' + err.message);
  }
}

// Centralised so that every field-based partial search goes through a single
// code path — changing the matching logic only requires editing this function.
function searchByField(field, value) {
  try {
    const authors = readAuthors();
    return authors.filter(author =>
      author[field].toLowerCase().includes(value.toLowerCase())
    );
  } catch (err) {
    throw new Error(`no se pudo buscar autores por ${field}: ` + err.message);
  }
}

function searchByName(name)             { return searchByField('name', name); }
function searchByNationality(nat)       { return searchByField('nationality', nat); }

// busca un autor cuyo nombre coincida, devuelve el objeto o null si no existe
function findByName(name) {
  try {
    const authors = readAuthors();
    const found = authors.find(author => author.name.toLowerCase() === name.toLowerCase());
    return found || null;
  } catch (err) {
    throw new Error('no se pudo buscar el autor por nombre: ' + err.message);
  }
}

// busca el autor por id, reemplaza sus datos y guarda el archivo
function updateAuthor(id, data) {
  try {
    const authors = readAuthors();
    // busco la posición del autor en el array
    const index = authors.findIndex(author => author.id === id);
    if (index === -1) {
      throw new Error('no se encontró un autor con ese id');
    }
    // reemplazo el autor manteniendo el mismo id
    authors[index] = { id: id, ...data };
    writeAuthors(authors);
    return authors[index];
  } catch (err) {
    throw new Error('no se pudo actualizar el autor: ' + err.message);
  }
}

// busca el autor por id, lo elimina del array y guarda el archivo
function deleteAuthor(id) {
  try {
    const authors = readAuthors();
    const index = authors.findIndex(author => author.id === id);
    if (index === -1) {
      throw new Error('no se encontró un autor con ese id');
    }
    // saco el autor del array y guardo el que eliminé para devolverlo
    const deleted = authors.splice(index, 1)[0];
    writeAuthors(authors);
    return deleted;
  } catch (err) {
    throw new Error('no se pudo eliminar el autor: ' + err.message);
  }
}
// exporto las funciones para que el controlador las pueda usar
module.exports = { getAllAuthors, addAuthor, findByName, searchByName, searchByNationality, updateAuthor, deleteAuthor };
