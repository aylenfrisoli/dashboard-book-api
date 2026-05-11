// Servidor HTTP "Bridge": sirve el frontend y traduce peticiones HTTP a comandos TCP.
//
// Cómo funciona el flujo:
//   Navegador --HTTP--> web_server.js --TCP--> server.js (puerto 8080)
//
// Por qué una conexión TCP por petición: el protocolo es request/response puro
// (un comando → una línea de respuesta), así que no conviene mantener una sola
// conexión compartida donde las respuestas podrían entremezclarse.

const http = require('http');
const net  = require('net');
const fs   = require('fs');
const path = require('path');

const TCP_PORT  = 8080;
const HTTP_PORT = 3000;
const INDEX_HTML = path.join(__dirname, 'index.html');

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
};

// ─────────────────────────────────────────────────────────────
// TCP helper
// ─────────────────────────────────────────────────────────────

/**
 * Abre una conexión TCP, envía UN comando y espera la respuesta completa.
 *
 * El servidor TCP delimita cada respuesta con '\n', así que acumulamos datos
 * en un buffer (porque TCP puede llegar en varios chunks) y resolvemos cuando
 * encontramos el primer salto de línea.
 */
function sendTcpCommand(command) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const settle = (fn, val) => { if (!settled) { settled = true; fn(val); } };

    const socket = net.connect({ port: TCP_PORT }, () => {
      socket.write(command + '\n');
    });

    // Guard: if the TCP server accepts the connection but never sends a response,
    // reject after 5 s instead of hanging the HTTP request indefinitely.
    socket.setTimeout(5000);
    socket.on('timeout', () => {
      socket.destroy();
      const timeoutErr = new Error('ETIMEDOUT: el servidor TCP no respondió a tiempo');
      timeoutErr.code = 'ETIMEDOUT';
      settle(reject, timeoutErr);
    });

    socket.setEncoding('utf8');
    let buffer = '';

    socket.on('data', chunk => {
      buffer += chunk;
      const newlineIdx = buffer.indexOf('\n');
      if (newlineIdx !== -1) {
        const line = buffer.slice(0, newlineIdx);
        socket.destroy(); // cerramos limpio: ya tenemos lo que necesitamos
        try {
          settle(resolve, JSON.parse(line));
        } catch {
          settle(reject, new Error('Respuesta TCP inválida: ' + line));
        }
      }
    });

    socket.on('error', err => {
      settle(reject, err);
    });
  });
}

// ─────────────────────────────────────────────────────────────
// HTTP helpers
// ─────────────────────────────────────────────────────────────

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { reject(new Error('Body JSON inválido')); }
    });
    req.on('error', reject);
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function sendError(res, statusCode, message) {
  sendJSON(res, statusCode, { status: 'error', message });
}

// ─────────────────────────────────────────────────────────────
// Servidor HTTP
// ─────────────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
  const { method } = req;
  const pathname = req.url.split('?')[0]; // ignoramos query string para el ruteo

  // Cabeceras CORS: permiten que el HTML sirva fetch() al mismo origen sin problemas
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  try {

    // ── Servir el HTML ──────────────────────────────────────
    if (method === 'GET' && pathname === '/') {
      const html = fs.readFileSync(INDEX_HTML);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    // ── Archivos estáticos (styles.css, tailwind.config.js, js/*.js) ──
    if (method === 'GET' && !pathname.startsWith('/api/')) {
      const filePath = path.resolve(__dirname, pathname.slice(1));
      if (!filePath.startsWith(path.resolve(__dirname))) {
        return sendError(res, 403, 'Acceso denegado.');
      }
      const mime = STATIC_MIME[path.extname(filePath)];
      if (!mime) return sendError(res, 415, 'Tipo de archivo no soportado.');
      const content = fs.readFileSync(filePath);
      res.writeHead(200, { 'Content-Type': mime });
      return res.end(content);
    }

    // ── LIBROS ──────────────────────────────────────────────
    if (pathname === '/api/books') {

      if (method === 'GET') {
        // Pedimos libros, autores y editoriales en paralelo para poder unir nombres
        const [booksRes, authorsRes, publishersRes] = await Promise.all([
          sendTcpCommand('OBTENER LIBROS'),
          sendTcpCommand('OBTENER AUTORES'),
          sendTcpCommand('OBTENER EDITORIALES'),
        ]);

        // Construimos mapas id→objeto para búsqueda O(1)
        const authorMap    = Object.fromEntries((authorsRes.data    || []).map(a => [a.id, a]));
        const publisherMap = Object.fromEntries((publishersRes.data || []).map(p => [p.id, p]));

        // Traducimos los campos del backend (inglés) a los del frontend (español)
        const enriched = (booksRes.data || []).map(b => ({
          id:        b.id,
          titulo:    b.title,
          autor:     authorMap[b.authorId]?.name    || '(sin autor)',
          editorial: publisherMap[b.publisherId]?.name || '(sin editorial)',
          año:       b.year,
          genero:    b.genre,
        }));

        return sendJSON(res, 200, { status: 'success', data: enriched });
      }

      if (method === 'POST') {
        const body = await readBody(req);
        const payload = {
          title:         body.titulo,
          authorName:    body.autor,
          publisherName: body.editorial,
          year:          Number(body.año),
          genre:         body.genero || '',
        };
        const result = await sendTcpCommand('AGREGAR LIBRO ' + JSON.stringify(payload));
        return sendJSON(res, result.status === 'success' ? 201 : 400, result);
      }
    }

    // /api/books/:id
    const bookMatch = pathname.match(/^\/api\/books\/([^/]+)$/);
    if (bookMatch) {
      const id = bookMatch[1];

      if (method === 'PATCH') {
        const body = await readBody(req);
        const payload = {
          id,
          title:         body.titulo,
          authorName:    body.autor,
          publisherName: body.editorial,
          year:          Number(body.año),
          genre:         body.genero || '',
        };
        const result = await sendTcpCommand('ACTUALIZAR LIBRO ' + JSON.stringify(payload));
        return sendJSON(res, result.status === 'success' ? 200 : 400, result);
      }

      if (method === 'DELETE') {
        const result = await sendTcpCommand('ELIMINAR LIBRO ' + id);
        return sendJSON(res, result.status === 'success' ? 200 : 400, result);
      }
    }

    // ── AUTORES ─────────────────────────────────────────────
    if (pathname === '/api/authors') {

      if (method === 'GET') {
        const result = await sendTcpCommand('OBTENER AUTORES');
        const mapped = (result.data || []).map(a => ({
          id:           a.id,
          nombre:       a.name,
          nacionalidad: a.nationality,
          nacimiento:   '',
          libros:       0,
        }));
        return sendJSON(res, 200, { status: 'success', data: mapped });
      }

      if (method === 'POST') {
        const body = await readBody(req);
        const payload = { name: body.nombre, nationality: body.nacionalidad };
        const result = await sendTcpCommand('AGREGAR AUTOR ' + JSON.stringify(payload));
        return sendJSON(res, result.status === 'success' ? 201 : 400, result);
      }
    }

    // /api/authors/:id
    const authorMatch = pathname.match(/^\/api\/authors\/([^/]+)$/);
    if (authorMatch) {
      const id = authorMatch[1];

      if (method === 'PATCH') {
        const body = await readBody(req);
        const payload = { id, name: body.nombre, nationality: body.nacionalidad };
        const result = await sendTcpCommand('ACTUALIZAR AUTOR ' + JSON.stringify(payload));
        return sendJSON(res, result.status === 'success' ? 200 : 400, result);
      }

      if (method === 'DELETE') {
        const result = await sendTcpCommand('ELIMINAR AUTOR ' + id);
        return sendJSON(res, result.status === 'success' ? 200 : 400, result);
      }
    }

    // ── EDITORIALES ─────────────────────────────────────────
    if (pathname === '/api/publishers') {

      if (method === 'GET') {
        const result = await sendTcpCommand('OBTENER EDITORIALES');
        const mapped = (result.data || []).map(p => ({
          id:        p.id,
          nombre:    p.name,
          pais:      p.country,
          fundacion: '',
        }));
        return sendJSON(res, 200, { status: 'success', data: mapped });
      }

      if (method === 'POST') {
        const body = await readBody(req);
        const payload = { name: body.nombre, country: body.pais };
        const result = await sendTcpCommand('AGREGAR EDITORIAL ' + JSON.stringify(payload));
        return sendJSON(res, result.status === 'success' ? 201 : 400, result);
      }
    }

    // /api/publishers/:id
    const publisherMatch = pathname.match(/^\/api\/publishers\/([^/]+)$/);
    if (publisherMatch) {
      const id = publisherMatch[1];

      if (method === 'PATCH') {
        const body = await readBody(req);
        const payload = { id, name: body.nombre, country: body.pais };
        const result = await sendTcpCommand('ACTUALIZAR EDITORIAL ' + JSON.stringify(payload));
        return sendJSON(res, result.status === 'success' ? 200 : 400, result);
      }

      if (method === 'DELETE') {
        const result = await sendTcpCommand('ELIMINAR EDITORIAL ' + id);
        return sendJSON(res, result.status === 'success' ? 200 : 400, result);
      }
    }

    // Ruta no encontrada
    sendError(res, 404, 'Ruta no encontrada: ' + pathname);

  } catch (err) {
    console.error('[web_server] Error:', err.message);

    if (err.message === 'Body JSON inválido') {
      return sendError(res, 400, 'El cuerpo de la petición no es JSON válido.');
    }

    // index.html missing → deployment problem, not a TCP issue
    if (err.code === 'ENOENT') {
      return sendError(res, 500, 'Archivo index.html no encontrado. Verificá que esté en el directorio raíz del proyecto.');
    }

    // TCP server unreachable, reset, or timed out → upstream dependency unavailable
    if (['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT'].includes(err.code)) {
      return sendError(res, 503, 'El servidor TCP no está disponible. Asegurate de que esté corriendo con: npm start');
    }

    sendError(res, 503, err.message);
  }
});

server.listen(HTTP_PORT, () => {
  console.log(`Servidor web corriendo en http://localhost:${HTTP_PORT}`);
  console.log(`Conectando peticiones al servidor TCP en el puerto ${TCP_PORT}`);
  console.log('Para usar el sistema:');
  console.log('  1. npm start          → levanta el backend TCP (puerto 8080)');
  console.log(`  2. node web_server.js → levanta este bridge (puerto ${HTTP_PORT})`);
  console.log(`  3. Abrir http://localhost:${HTTP_PORT} en el navegador`);
});
