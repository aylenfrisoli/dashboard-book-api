/* ─────────────────────────────────────────────────────────────────────
   UTILIDADES
   ───────────────────────────────────────────────────────────────────── */

// Escapa caracteres HTML para prevenir XSS al interpolar datos del backend
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g,
    c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])
  );
}

/* ─────────────────────────────────────────────────────────────────────
   TEMPLATES (generadores de HTML)
   Funciones puras: reciben datos → devuelven strings de HTML.
   Al separarlas del render, son fáciles de testear y modificar
   sin tocar la lógica de estado.
   ───────────────────────────────────────────────────────────────────── */

// Fila vacía reutilizable para todos los tbodys
function emptyRow(filter, cols, custom) {
  const msg = custom
    ? custom
    : filter
      ? `Sin resultados para "<strong>${esc(filter)}</strong>".`
      : 'No hay registros todavía. ¡Usá el botón "+" para crear el primero!';
  return `<tr><td colspan="${cols}" class="px-6 py-16 text-center text-[13px] text-ink-500">${msg}</td></tr>`;
}

// SVGs reutilizables — definirlos una vez evita repetición en cada fila
const ICON_EDIT = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>`;
const ICON_DEL  = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/></svg>`;

// Botones de acción compartidos por todas las filas
function actionBtns(entity, id) {
  return `
    <div class="row-actions inline-flex items-center gap-0.5">
      <button class="p-1.5 rounded hover:bg-paper-200 text-ink-600" title="Editar"
              data-action="edit" data-entity="${entity}" data-id="${esc(id)}">${ICON_EDIT}</button>
      <button class="p-1.5 rounded hover:bg-paper-200 text-ink-600" title="Eliminar"
              data-action="delete" data-entity="${entity}" data-id="${esc(id)}">${ICON_DEL}</button>
    </div>`;
}

function libroRow(b) {
  return `
    <tr class="row hairline-b align-middle cursor-pointer hover:bg-amber-50/50" data-id="${esc(b.id)}">
      <td class="pl-6 pr-2 py-2.5"><input type="checkbox" class="accent-ember-600"></td>
      <td class="px-2 py-2.5">
        <div class="flex items-center gap-2.5">
          <div class="w-7 h-9 stripe-placeholder rounded-sm shrink-0 hairline-b"></div>
          <div class="min-w-0">
            <div class="text-ink-900 font-medium truncate">${esc(b.titulo)}</div>
            <div class="text-[11px] text-ink-500 font-mono truncate">${esc(b.id.slice(0, 8))}…</div>
          </div>
        </div>
      </td>
      <td class="px-2 py-2.5 text-ink-700 truncate">${esc(b.autor)}</td>
      <td class="px-2 py-2.5 text-ink-700 truncate">${esc(b.editorial)}</td>
      <td class="px-2 py-2.5 text-ink-600 tabular">${esc(b.año)}</td>
      <td class="px-2 py-2.5 font-mono text-[12px] text-ink-600">${esc(b.genero || '—')}</td>
      <td class="px-2 py-2.5 text-right pr-6">${actionBtns('libro', b.id)}</td>
    </tr>`;
}

function autorRow(a) {
  const initials = a.nombre.split(' ').map(p => p[0]).slice(0, 2).join('');
  return `
    <tr class="row hairline-b align-middle cursor-pointer hover:bg-amber-50/50" data-id="${esc(a.id)}">
      <td class="pl-6 pr-2 py-2.5"><input type="checkbox" class="accent-ember-600"></td>
      <td class="px-2 py-2.5">
        <div class="flex items-center gap-2.5">
          <div class="w-7 h-7 rounded-full bg-paper-150 flex items-center justify-center text-[11px] font-medium text-ink-700">${esc(initials)}</div>
          <div class="text-ink-900 font-medium">${esc(a.nombre)}</div>
        </div>
      </td>
      <td class="px-2 py-2.5 text-ink-700">${esc(a.nacionalidad)}</td>
      <td class="px-2 py-2.5 text-ink-600 tabular">${esc(a.nacimiento || '—')}</td>
      <td class="px-2 py-2.5 text-ink-600 tabular">${esc(a.libros ?? 0)}</td>
      <td class="px-2 py-2.5 text-right pr-6">${actionBtns('autor', a.id)}</td>
    </tr>`;
}

function editorialRow(e) {
  return `
    <tr class="row hairline-b align-middle cursor-pointer hover:bg-amber-50/50" data-id="${esc(e.id)}">
      <td class="pl-6 pr-2 py-2.5"><input type="checkbox" class="accent-ember-600"></td>
      <td class="px-2 py-2.5 text-ink-900 font-medium">${esc(e.nombre)}</td>
      <td class="px-2 py-2.5 text-ink-700">${esc(e.pais)}</td>
      <td class="px-2 py-2.5 text-right pr-6">${actionBtns('editorial', e.id)}</td>
    </tr>`;
}

/* ─────────────────────────────────────────────────────────────────────
   FORMULARIOS — HTML generado para cada entidad
   ───────────────────────────────────────────────────────────────────── */

// Helper: genera un campo de formulario consistente
// disabled=true → estilo visual de lectura (borde tenue, fondo transparente)
function field({ label, name, value = '', type = 'text', hint = '', placeholder = '', disabled = false }) {
  const inputClass = disabled
    ? 'w-full px-3 py-2 text-[13px] bg-transparent border border-paper-200 rounded-md text-ink-600 cursor-default'
    : 'focus-ring w-full px-3 py-2 text-[13px] bg-paper-50 hairline-b rounded-md placeholder:text-ink-400';
  return `
    <label class="block">
      <div class="flex items-baseline justify-between mb-1.5">
        <span class="text-[12px] font-medium text-ink-700">${label}</span>
        ${hint ? `<span class="text-[11px] text-ink-500">${hint}</span>` : ''}
      </div>
      <input name="${name}" type="${type}" value="${esc(value)}"
             placeholder="${esc(placeholder)}"
             ${disabled ? 'disabled' : ''}
             class="${inputClass}" />
    </label>`;
}

function buildLibroForm(b, readonly = false) {
  b = b || {};
  return `
    <div class="space-y-5">
      ${field({ label: 'Título',    name: 'titulo',    value: b.titulo,    placeholder: 'Ej. Rayuela',      disabled: readonly })}
      ${field({ label: 'Autor',     name: 'autor',     value: b.autor,     placeholder: 'Nombre del autor', disabled: readonly })}
      <div class="grid grid-cols-2 gap-4">
        ${field({ label: 'Editorial', name: 'editorial', value: b.editorial, placeholder: 'Sudamericana', disabled: readonly })}
        ${field({ label: 'Año',       name: 'año',       value: b.año,       type: 'number', placeholder: '1963', disabled: readonly })}
      </div>
      ${field({ label: 'Género', name: 'genero', value: b.genero, placeholder: 'Ficción, Novela, Ensayo…', disabled: readonly })}
    </div>`;
}

function buildAutorForm(a, readonly = false) {
  a = a || {};
  return `
    <div class="space-y-5">
      ${field({ label: 'Nombre completo', name: 'nombre',       value: a.nombre,       placeholder: 'Ej. Julio Cortázar', disabled: readonly })}
      ${field({ label: 'Nacionalidad',    name: 'nacionalidad', value: a.nacionalidad, placeholder: 'Argentina',           disabled: readonly })}
    </div>`;
}

function buildEditorialForm(e, readonly = false) {
  e = e || {};
  return `
    <div class="space-y-5">
      ${field({ label: 'Nombre', name: 'nombre', value: e.nombre, placeholder: 'Ej. Sudamericana', disabled: readonly })}
      ${field({ label: 'País',   name: 'pais',   value: e.pais,   placeholder: 'Argentina',         disabled: readonly })}
    </div>`;
}
