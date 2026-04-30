// vista: da forma a todas las respuestas que el servidor envía al cliente

// arma la respuesta cuando la operación fue exitosa
function formatSuccess(data) {
  const response = { status: 'success', data: data };
  return JSON.stringify(response);
}

// arma la respuesta cuando ocurrió un error
function formatError(message) {
  const response = { status: 'error', message: message };
  return JSON.stringify(response);
}
// exporta las funciones para que puedan ser utilizadas en otros módulos
module.exports = { formatSuccess, formatError };
