// cliente TCP que se conecta al servidor y permite al usuario enviar comandos desde la terminal

const net = require('net');
const readline = require('readline');

// puerto y dirección del servidor al que me conecto
const PORT = 8080;
const HOST = '127.0.0.1';

// creo la interfaz para leer lo que el usuario escribe en la terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// me conecto al servidor y muestro el menú cuando la conexión se establece
const socket = net.connect(PORT, HOST, function() {
  console.log('conectado al servidor en el puerto ' + PORT);
  showMenu();
});

// configuro el socket para recibir texto en lugar de datos binarios
socket.setEncoding('utf8');

// buffer para acumular la respuesta del servidor hasta recibir una línea completa
let responseBuffer = '';

socket.on('data', function(chunk) {
  responseBuffer += chunk;

  // separo por salto de línea para obtener respuestas completas
  const lines = responseBuffer.split('\n');

  // el último elemento puede estar incompleto, lo guardo para el próximo fragmento
  responseBuffer = lines.pop();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line === '') {
      continue;
    }

    console.log('');
    console.log('respuesta del servidor:');

    try {
      // intento mostrar la respuesta en formato legible
      const parsed = JSON.parse(line);
      // si la operación fue exitosa pero no hay resultados, muestro un mensaje
      if (parsed.status === 'success' && Array.isArray(parsed.data) && parsed.data.length === 0) {
        console.log('no se encontraron resultados.');
      } else {
        console.log(JSON.stringify(parsed, null, 2));
      }
    } catch (err) {
      // si la respuesta no es un JSON válido, la muestro como texto simple
      console.log(line);
    }

    showMenu();
  }
});

// cuando el servidor cierra la conexión, termino el proceso
socket.on('close', function() {
  console.log('conexión con el servidor cerrada');
  rl.close();
  process.exit(0);
});

socket.on('error', function(err) {
  // aviso si el servidor no está corriendo
  if (err.code === 'ECONNREFUSED') {
    console.error('error: no se pudo conectar al servidor. asegurate de que esté corriendo con npm start.');
  } else {
    console.error('error de conexión: ' + err.message);
  }
  rl.close();
  process.exit(1);
});

// cuando el usuario cierra la terminal, cierro también la conexión TCP
rl.on('close', function() {
  socket.destroy();
  process.exit(0);
});

// muestra el menú de opciones en pantalla y espera que el usuario elija
function showMenu() {
  console.log('');
  console.log('=== api de gestión de biblioteca ===');
  console.log('--- Libros ---');
  console.log('1.  OBTENER LIBROS');
  console.log('2.  AGREGAR LIBRO');
  console.log('3.  ACTUALIZAR LIBRO');
  console.log('4.  ELIMINAR LIBRO');
  console.log('5.  BUSCAR LIBROS POR TÍTULO');
  console.log('6.  BUSCAR LIBROS POR ID DE AUTOR');
  console.log('--- Autores ---');
  console.log('7.  OBTENER AUTORES');
  console.log('8.  AGREGAR AUTOR');
  console.log('9.  ACTUALIZAR AUTOR');
  console.log('10. ELIMINAR AUTOR');
  console.log('11. BUSCAR AUTORES POR NOMBRE');
  console.log('12. BUSCAR AUTORES POR NACIONALIDAD');
  console.log('--- Editoriales ---');
  console.log('13. OBTENER EDITORIALES');
  console.log('14. AGREGAR EDITORIAL');
  console.log('15. ACTUALIZAR EDITORIAL');
  console.log('16. ELIMINAR EDITORIAL');
  console.log('--------------------');
  console.log('0.  SALIR');
  rl.question('ingresá el número de opción o el comando: ', function(input) {
    handleInput(input.trim());
  });
}

// recibe la opción del usuario y la enruta a la acción
function handleInput(input) {
  const cmd = input.toUpperCase();

  // --- libros ---
  if (cmd === '1' || cmd === 'OBTENER LIBROS') {
    socket.write('OBTENER LIBROS\n');

  } else if (cmd === '2' || cmd === 'AGREGAR LIBRO') {
    promptAddBook();

  } else if (cmd === '3' || cmd === 'ACTUALIZAR LIBRO') {
    promptUpdateBook();

  } else if (cmd === '4' || cmd === 'ELIMINAR LIBRO') {
    rl.question('id del libro a eliminar: ', function(id) {
      socket.write('ELIMINAR LIBRO ' + id.trim() + '\n');
    });

  } else if (cmd === '5' || cmd === 'BUSCAR LIBROS POR TÍTULO') {
    rl.question('ingresá el título a buscar: ', function(title) {
      socket.write('BUSCAR LIBROS TITULO ' + title.trim() + '\n');
    });

  } else if (cmd === '6' || cmd === 'BUSCAR LIBROS POR ID DE AUTOR') {
    rl.question('ingresá el id del autor: ', function(authorId) {
      socket.write('BUSCAR LIBROS AUTOR ' + authorId.trim() + '\n');
    });

  // --- autores ---
  } else if (cmd === '7' || cmd === 'OBTENER AUTORES') {
    socket.write('OBTENER AUTORES\n');

  } else if (cmd === '8' || cmd === 'AGREGAR AUTOR') {
    promptAddAuthor();

  } else if (cmd === '9' || cmd === 'ACTUALIZAR AUTOR') {
    promptUpdateAuthor();

  } else if (cmd === '10' || cmd === 'ELIMINAR AUTOR') {
    rl.question('id del autor a eliminar: ', function(id) {
      socket.write('ELIMINAR AUTOR ' + id.trim() + '\n');
    });

  } else if (cmd === '11' || cmd === 'BUSCAR AUTORES POR NOMBRE') {
    rl.question('ingresá el nombre a buscar: ', function(name) {
      socket.write('BUSCAR AUTORES NOMBRE ' + name.trim() + '\n');
    });

  } else if (cmd === '12' || cmd === 'BUSCAR AUTORES POR NACIONALIDAD') {
    rl.question('ingresá la nacionalidad a buscar: ', function(nationality) {
      socket.write('BUSCAR AUTORES NACIONALIDAD ' + nationality.trim() + '\n');
    });

  // --- editoriales ---
  } else if (cmd === '13' || cmd === 'OBTENER EDITORIALES') {
    socket.write('OBTENER EDITORIALES\n');

  } else if (cmd === '14' || cmd === 'AGREGAR EDITORIAL') {
    promptAddPublisher();

  } else if (cmd === '15' || cmd === 'ACTUALIZAR EDITORIAL') {
    promptUpdatePublisher();

  } else if (cmd === '16' || cmd === 'ELIMINAR EDITORIAL') {
    rl.question('id de la editorial a eliminar: ', function(id) {
      socket.write('ELIMINAR EDITORIAL ' + id.trim() + '\n');
    });

  // --- salir ---
  } else if (cmd === '0' || cmd === 'SALIR') {
    console.log('cerrando conexión...');
    socket.destroy();
    rl.close();

  } else {
    console.log('opción desconocida: ' + input);
    showMenu();
  }
}

// pide los datos del libro nuevo campo por campo y los envía al servidor
function promptAddBook() {
  rl.question('título: ', function(title) {
    rl.question('nombre del autor: ', function(authorName) {
      rl.question('nombre de la editorial: ', function(publisherName) {
        rl.question('año: ', function(year) {
          rl.question('género: ', function(genre) {
            const payload = {
              title: title.trim(),
              authorName: authorName.trim(),
              publisherName: publisherName.trim(),
              year: parseInt(year.trim(), 10),
              genre: genre.trim()
            };
            socket.write('AGREGAR LIBRO ' + JSON.stringify(payload) + '\n');
          });
        });
      });
    });
  });
}

// pide el id del libro a modificar y los nuevos datos, luego los envía al servidor
function promptUpdateBook() {
  rl.question('id del libro a actualizar: ', function(id) {
    rl.question('nuevo título: ', function(title) {
      rl.question('nuevo nombre del autor: ', function(authorName) {
        rl.question('nuevo nombre de la editorial: ', function(publisherName) {
          rl.question('nuevo año: ', function(year) {
            rl.question('nuevo género: ', function(genre) {
              const payload = {
                id: id.trim(),
                title: title.trim(),
                authorName: authorName.trim(),
                publisherName: publisherName.trim(),
                year: parseInt(year.trim(), 10),
                genre: genre.trim()
              };
              socket.write('ACTUALIZAR LIBRO ' + JSON.stringify(payload) + '\n');
            });
          });
        });
      });
    });
  });
}

// pide los datos del autor nuevo y los envía al servidor
function promptAddAuthor() {
  rl.question('nombre: ', function(name) {
    rl.question('nacionalidad: ', function(nationality) {
      const payload = {
        name: name.trim(),
        nationality: nationality.trim()
      };
      socket.write('AGREGAR AUTOR ' + JSON.stringify(payload) + '\n');
    });
  });
}

// pide el id del autor a modificar y los nuevos datos, luego los envía al servidor
function promptUpdateAuthor() {
  rl.question('id del autor a actualizar: ', function(id) {
    rl.question('nuevo nombre: ', function(name) {
      rl.question('nueva nacionalidad: ', function(nationality) {
        const payload = {
          id: id.trim(),
          name: name.trim(),
          nationality: nationality.trim()
        };
        socket.write('ACTUALIZAR AUTOR ' + JSON.stringify(payload) + '\n');
      });
    });
  });
}

// pide los datos de la editorial nueva y los envía al servidor
function promptAddPublisher() {
  rl.question('nombre: ', function(name) {
    rl.question('país: ', function(country) {
      const payload = {
        name: name.trim(),
        country: country.trim()
      };
      socket.write('AGREGAR EDITORIAL ' + JSON.stringify(payload) + '\n');
    });
  });
}

// pide el id de la editorial a modificar y los nuevos datos, luego los envía al servidor
function promptUpdatePublisher() {
  rl.question('id de la editorial a actualizar: ', function(id) {
    rl.question('nuevo nombre: ', function(name) {
      rl.question('nuevo país: ', function(country) {
        const payload = {
          id: id.trim(),
          name: name.trim(),
          country: country.trim()
        };
        socket.write('ACTUALIZAR EDITORIAL ' + JSON.stringify(payload) + '\n');
      });
    });
  });
}
