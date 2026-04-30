// servidor TCP principal que recibe conexiones, lee comandos y devuelve respuestas

const net = require('net');

const booksController = require('./controllers/booksController');
const authorsController = require('./controllers/authorsController');
const publishersController = require('./controllers/publishersController');
const responseFormatter = require('./views/responseFormatter');

const PORT = 8080;

const server = net.createServer(function(socket) {
  console.log('cliente conectado desde ' + socket.remoteAddress + ':' + socket.remotePort);

  // configuro el socket para recibir texto en lugar de datos binarios
  socket.setEncoding('utf8');

  // cada conexión tiene su propio buffer para acumular datos hasta recibir una línea completa
  let buffer = '';

  socket.on('data', function(chunk) {
    // agrego el fragmento recibido al buffer
    buffer += chunk;

    // separo por salto de línea para obtener los comandos completos
    const lines = buffer.split('\n');

    // el último elemento puede estar incompleto, lo guardo para el próximo fragmento
    buffer = lines.pop();

    for (let i = 0; i < lines.length; i++) {
      const command = lines[i].trim();

      // ignoro líneas vacías
      if (command === '') {
        continue;
      }

      console.log('comando recibido: ' + command);

      let response;

      // comparo el comando recibido y lo envío al controlador correspondiente

      if (command === 'OBTENER LIBROS') {
        response = booksController.getBooks();

      } else if (command.startsWith('AGREGAR LIBRO ')) {
        // extraigo el texto que viene después del nombre del comando
        const jsonString = command.slice(14);
        try {
          const data = JSON.parse(jsonString);
          response = booksController.addBook(data);
        } catch (err) {
          response = responseFormatter.formatError('el payload JSON es inválido para AGREGAR LIBRO');
        }

      } else if (command.startsWith('BUSCAR LIBROS TITULO ')) {
        const title = command.slice(21);
        response = booksController.searchByTitle(title);

      } else if (command.startsWith('BUSCAR LIBROS AUTOR ')) {
        const authorId = command.slice(20);
        response = booksController.searchByAuthor(authorId);

      } else if (command === 'OBTENER AUTORES') {
        response = authorsController.getAuthors();

      } else if (command.startsWith('AGREGAR AUTOR ')) {
        const jsonString = command.slice(14);
        try {
          const data = JSON.parse(jsonString);
          response = authorsController.addAuthor(data);
        } catch (err) {
          response = responseFormatter.formatError('el payload JSON es inválido para AGREGAR AUTOR');
        }

      } else if (command.startsWith('BUSCAR AUTORES NOMBRE ')) {
        const name = command.slice(22);
        response = authorsController.searchByName(name);

      } else if (command.startsWith('BUSCAR AUTORES NACIONALIDAD ')) {
        const nationality = command.slice(28);
        response = authorsController.searchByNationality(nationality);

      } else if (command === 'OBTENER EDITORIALES') {
        response = publishersController.getPublishers();

      } else if (command.startsWith('AGREGAR EDITORIAL ')) {
        const jsonString = command.slice(18);
        try {
          const data = JSON.parse(jsonString);
          response = publishersController.addPublisher(data);
        } catch (err) {
          response = responseFormatter.formatError('el payload JSON es inválido para AGREGAR EDITORIAL');
        }

      } else if (command.startsWith('ACTUALIZAR LIBRO ')) {
        const jsonString = command.slice(17);
        try {
          const data = JSON.parse(jsonString);
          response = booksController.updateBook(data);
        } catch (err) {
          response = responseFormatter.formatError('el payload JSON es inválido para ACTUALIZAR LIBRO');
        }

      } else if (command.startsWith('ELIMINAR LIBRO ')) {
        const id = command.slice(15);
        response = booksController.deleteBook(id);

      } else if (command.startsWith('ACTUALIZAR AUTOR ')) {
        const jsonString = command.slice(17);
        try {
          const data = JSON.parse(jsonString);
          response = authorsController.updateAuthor(data);
        } catch (err) {
          response = responseFormatter.formatError('el payload JSON es inválido para ACTUALIZAR AUTOR');
        }

      } else if (command.startsWith('ELIMINAR AUTOR ')) {
        const id = command.slice(15);
        response = authorsController.deleteAuthor(id);

      } else if (command.startsWith('ACTUALIZAR EDITORIAL ')) {
        const jsonString = command.slice(21);
        try {
          const data = JSON.parse(jsonString);
          response = publishersController.updatePublisher(data);
        } catch (err) {
          response = responseFormatter.formatError('el payload JSON es inválido para ACTUALIZAR EDITORIAL');
        }

      } else if (command.startsWith('ELIMINAR EDITORIAL ')) {
        const id = command.slice(19);
        response = publishersController.deletePublisher(id);

      } else {
        // si no coincidió con ningún comando conocido, aviso del error
        response = responseFormatter.formatError('comando desconocido: ' + command);
      }

      // envío la respuesta al cliente seguida de un salto de línea como delimitador
      socket.write(response + '\n');
    }
  });

  socket.on('close', function() {
    console.log('cliente desconectado desde ' + socket.remoteAddress);
  });

  // registro el error del socket sin detener el servidor para que otras conexiones sigan funcionando
  socket.on('error', function(err) {
    console.error('error en el socket: ' + err.message);
  });
});

// manejo errores a nivel del servidor
server.on('error', function(err) {
  // aviso específico si el puerto ya está siendo usado por otro proceso
  if (err.code === 'EADDRINUSE') {
    console.error('error: el puerto ' + PORT + ' ya está en uso. detené el otro proceso e intentá de nuevo.');
  } else {
    console.error('error del servidor: ' + err.message);
  }
});

server.listen(PORT, function() {
  console.log('el servidor está escuchando en el puerto ' + PORT);
  console.log('esperando que los clientes se conecten...');
});
