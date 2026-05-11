/* ─────────────────────────────────────────────────────────────────────
   CAPA DE API
   Un único punto de comunicación con el bridge HTTP. Centralizar aquí
   significa que si cambia la URL base, solo lo tocamos en un lugar.
   ───────────────────────────────────────────────────────────────────── */
async function apiFetch(endpoint, method = 'GET', body = null) {
  const options = { method };
  if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(endpoint, options);
    return res.json(); // siempre devuelve { status, data | message }
  } catch {
    // Si el bridge no está corriendo, devolvemos un error uniforme
    return { status: 'error', message: 'No se pudo conectar al servidor. ¿Está corriendo web_server.js?' };
  }
}
