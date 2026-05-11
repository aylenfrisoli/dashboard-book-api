/* ─────────────────────────────────────────────────────────────────────
   REFERENCIAS AL DOM
   Capturamos los nodos UNA sola vez al cargar. Guardar referencias en
   un objeto evita re-consultar el DOM en cada acción (mejor performance).
   ───────────────────────────────────────────────────────────────────── */
const $ = {
  views:             document.querySelectorAll('[data-view]'),
  navItems:          document.querySelectorAll('.nav-item'),
  breadcrumb:        document.querySelector('[data-breadcrumb]'),
  newLabel:          document.querySelector('[data-newlabel]'),
  resultCount:       document.querySelector('[data-resultcount]'),
  countLibros:       document.querySelector('[data-count="libros"]'),
  countAutores:      document.querySelector('[data-count="autores"]'),
  countEditoriales:  document.querySelector('[data-count="editoriales"]'),

  tbodyLibros:       document.querySelector('[data-tbody="libros"]'),
  tbodyAutores:      document.querySelector('[data-tbody="autores"]'),
  tbodyEditoriales:  document.querySelector('[data-tbody="editoriales"]'),

  searchLibros:      document.querySelector('[data-search="libros"]'),
  searchAutores:     document.querySelector('[data-search="autores"]'),
  searchEditoriales: document.querySelector('[data-search="editoriales"]'),

  sortLibros:        document.querySelector('[data-sort="libros"]'),
  filterLibros:      document.querySelector('[data-filter="libros"]'),
  sortAutores:       document.querySelector('[data-sort="autores"]'),
  filterAutores:     document.querySelector('[data-filter="autores"]'),
  sortEditoriales:   document.querySelector('[data-sort="editoriales"]'),
  filterEditoriales: document.querySelector('[data-filter="editoriales"]'),

  drawer:            document.getElementById('drawer'),
  drawerBody:        document.querySelector('[data-drawer-body]'),
  drawerTitle:       document.querySelector('[data-drawer-title]'),
  drawerEyebrow:     document.querySelector('[data-drawer-eyebrow]'),
  drawerDelete:      document.querySelector('[data-drawer-delete]'),
  drawerEditBtn:     document.querySelector('[data-drawer-to-edit]'),
  drawerSaveBtn:     document.querySelector('[data-drawer-save]'),
  drawerBtnLabel:    document.querySelector('[data-btn-label]'),

  toast:             document.getElementById('toast'),
  toastMsg:          document.querySelector('[data-toast-msg]'),

  bulkBar:           document.getElementById('bulk-bar'),
  bulkCount:         document.querySelector('[data-bulk-count]'),
  bulkDeleteBtn:     document.querySelector('[data-bulk-delete]'),
  bulkClearBtn:      document.querySelector('[data-bulk-clear]'),
};

/* ─────────────────────────────────────────────────────────────────────
   UTILIDADES DE UI
   ───────────────────────────────────────────────────────────────────── */

// Toast — notificación efímera en pantalla
let _toastTimer;
function toast(msg, isError = false) {
  $.toastMsg.textContent = msg;
  $.toast.style.opacity = '1';
  const dot = $.toast.querySelector('span');
  dot.className = isError
    ? 'w-1.5 h-1.5 rounded-full bg-red-400'
    : 'w-1.5 h-1.5 rounded-full bg-ember-500';
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { $.toast.style.opacity = '0'; }, 2400);
}

function updateSidebarCounts() {
  if ($.countLibros)      $.countLibros.textContent      = App.data.libros.length;
  if ($.countAutores)     $.countAutores.textContent     = App.data.autores.length;
  if ($.countEditoriales) $.countEditoriales.textContent = App.data.editoriales.length;
}

// Muestra "Cargando…" en el tbody de la vista activa
function setLoading() {
  const map = {
    libros:      { el: $.tbodyLibros,      cols: 7 },
    autores:     { el: $.tbodyAutores,     cols: 6 },
    editoriales: { el: $.tbodyEditoriales, cols: 4 },
  };
  const { el, cols } = map[App.currentView] || {};
  if (el) el.innerHTML = emptyRow('', cols, 'Cargando…');
}

/* ─────────────────────────────────────────────────────────────────────
   RENDER — escribe los templates en el DOM
   La separación template/render permite cambiar "cómo luce una fila"
   sin tocar "qué tabla se actualiza" y viceversa.
   ───────────────────────────────────────────────────────────────────── */

// Configuration table: adding a new entity only requires a new entry here.
const RENDER_CONFIG = {
  libros: {
    getTbody:    () => $.tbodyLibros,
    getData:     () => App.data.libros,
    cols:        7,
    rowFn:       libroRow,
    matches:     b => [b.titulo, b.autor, b.editorial, b.genero || ''],
    filterField: 'genero',
    filterLabel: 'Todos los géneros',
    sortFields: {
      'titulo-az': (a, b) => a.titulo.localeCompare(b.titulo),
      'titulo-za': (a, b) => b.titulo.localeCompare(a.titulo),
      'año-desc':  (a, b) => (Number(b.año) || 0) - (Number(a.año) || 0),
      'año-asc':   (a, b) => (Number(a.año) || 0) - (Number(b.año) || 0),
    },
  },
  autores: {
    getTbody:    () => $.tbodyAutores,
    getData:     () => App.data.autores,
    cols:        6,
    rowFn:       autorRow,
    matches:     a => [a.nombre, a.nacionalidad],
    filterField: 'nacionalidad',
    filterLabel: 'Todas las nacionalidades',
    sortFields: {
      'nombre-az': (a, b) => a.nombre.localeCompare(b.nombre),
      'nombre-za': (a, b) => b.nombre.localeCompare(a.nombre),
    },
  },
  editoriales: {
    getTbody:    () => $.tbodyEditoriales,
    getData:     () => App.data.editoriales,
    cols:        4,
    rowFn:       editorialRow,
    matches:     e => [e.nombre, e.pais],
    filterField: 'pais',
    filterLabel: 'Todos los países',
    sortFields: {
      'nombre-az': (a, b) => a.nombre.localeCompare(b.nombre),
      'nombre-za': (a, b) => b.nombre.localeCompare(a.nombre),
    },
  },
};

function renderTable(view, search = '') {
  const cfg       = RENDER_CONFIG[view];
  const q         = search.toLowerCase();
  const filterVal = App.filter[view];
  const sortKey   = App.sort[view];

  let rows = cfg.getData()
    .filter(item => !filterVal || item[cfg.filterField] === filterVal)
    .filter(item => !q || cfg.matches(item).some(f => f.toLowerCase().includes(q)));

  if (sortKey && cfg.sortFields[sortKey]) rows = [...rows].sort(cfg.sortFields[sortKey]);

  cfg.getTbody().innerHTML = rows.length
    ? rows.map(cfg.rowFn).join('')
    : emptyRow(search || filterVal, cfg.cols);

  if (view === 'libros' && $.resultCount) $.resultCount.textContent = rows.length;

  const masterCb = document.querySelector(`[data-select-all="${view}"]`);
  if (masterCb) { masterCb.checked = false; masterCb.indeterminate = false; }
  updateBulkBar();
}

// Rellena el <select> de filtro con los valores únicos del campo de la vista.
// Preserva la selección actual (App.filter[view]) al reconstruir las opciones.
function populateFilterSelect(view) {
  const cfg = RENDER_CONFIG[view];
  const selMap = {
    libros:      $.filterLibros,
    autores:     $.filterAutores,
    editoriales: $.filterEditoriales,
  };
  const sel = selMap[view];
  if (!sel) return;

  const current = App.filter[view];
  const values  = [...new Set(
    cfg.getData().map(item => item[cfg.filterField]).filter(Boolean)
  )].sort();

  sel.innerHTML = `<option value="">${cfg.filterLabel}</option>` +
    values.map(v => `<option value="${esc(v)}"${v === current ? ' selected' : ''}>${esc(v)}</option>`).join('');
}

/* ─────────────────────────────────────────────────────────────────────
   VISTAS — orquestan fetch + render por entidad
   Cada vista es independiente: carga sus datos y los renderiza.
   ───────────────────────────────────────────────────────────────────── */
async function showLibros() {
  setLoading();
  const res = await apiFetch('/api/books');
  if (res.status === 'success') {
    App.data.libros = res.data;
    populateFilterSelect('libros');
    renderTable('libros', $.searchLibros.value);
    updateSidebarCounts();
  } else {
    toast(res.message, true);
    $.tbodyLibros.innerHTML = emptyRow('', 7);
  }
}

async function showAutores() {
  setLoading();
  const res = await apiFetch('/api/authors');
  if (res.status === 'success') {
    App.data.autores = res.data;
    populateFilterSelect('autores');
    renderTable('autores', $.searchAutores.value);
    updateSidebarCounts();
  } else {
    toast(res.message, true);
    $.tbodyAutores.innerHTML = emptyRow('', 6);
  }
}

async function showEditoriales() {
  setLoading();
  const res = await apiFetch('/api/publishers');
  if (res.status === 'success') {
    App.data.editoriales = res.data;
    populateFilterSelect('editoriales');
    renderTable('editoriales', $.searchEditoriales.value);
    updateSidebarCounts();
  } else {
    toast(res.message, true);
    $.tbodyEditoriales.innerHTML = emptyRow('', 4);
  }
}

/* ─────────────────────────────────────────────────────────────────────
   ROUTER MANUAL
   navigate() es el corazón del SPA: decide qué se ve y dispara la
   carga de datos. No recarga la página — solo cambia el DOM.
   ───────────────────────────────────────────────────────────────────── */
const VIEWS = {
  libros:      { label: 'Libros',      newLabel: 'Nuevo libro',     load: showLibros },
  autores:     { label: 'Autores',     newLabel: 'Nuevo autor',     load: showAutores },
  editoriales: { label: 'Editoriales', newLabel: 'Nueva editorial', load: showEditoriales },
};

function navigate(view) {
  if (!(view in VIEWS)) return;
  App.currentView = view;

  // Alterna visibilidad de las secciones
  $.views.forEach(el => {
    const active = el.dataset.view === view;
    el.classList.toggle('hidden', !active);
    el.classList.toggle('flex', active);
    if (active) {
      // Forzamos reflow para que la animación @keyframes se dispare correctamente
      el.classList.remove('view');
      void el.offsetWidth;
      el.classList.add('view');
    }
  });

  // Resalta el ítem activo del sidebar
  $.navItems.forEach(btn => {
    btn.dataset.tab === view
      ? btn.setAttribute('aria-current', 'page')
      : btn.removeAttribute('aria-current');
  });

  $.breadcrumb.textContent = VIEWS[view].label;
  $.newLabel.textContent   = VIEWS[view].newLabel;

  VIEWS[view].load(); // dispara la carga de datos
}

/* ─────────────────────────────────────────────────────────────────────
   DRAWER — panel lateral de creación y edición
   openDrawer() recibe la entidad (libro/autor/editorial) y,
   opcionalmente, un registro existente. Esa info define el modo.
   ───────────────────────────────────────────────────────────────────── */

// Actualiza títulos, habilita/deshabilita campos y muestra/oculta botones del footer
// según el modo activo del Drawer. Se puede llamar tanto al abrir como al cambiar de modo.
function toggleDrawerMode(mode) {
  App.drawer.mode = mode;
  const { entity, record } = App.drawer;
  const isView = mode === 'view';
  const isNew  = mode === 'new';

  // Títulos según modo y entidad
  const nameForRecord = entity === 'libro' ? record?.titulo : record?.nombre;
  const newTitles = { libro: 'Nuevo libro', autor: 'Nuevo autor', editorial: 'Nueva editorial' };
  $.drawerTitle.textContent = isView  ? `Detalle: ${nameForRecord}`
                            : isNew   ? newTitles[entity]
                            :           `Editar: ${nameForRecord}`;
  if (!isView) $.drawerBtnLabel.textContent = isNew ? 'Guardar' : 'Actualizar';

  // Habilita/deshabilita controles del formulario
  $.drawerBody.querySelectorAll('input, select, textarea').forEach(el => {
    el.disabled = isView;
  });

  // Visibilidad de botones en el footer
  $.drawerDelete.style.display  = isNew  ? 'none' : '';   // solo con registro existente
  $.drawerEditBtn.style.display = isView ? ''     : 'none'; // solo en modo lectura
  $.drawerSaveBtn.style.display = isView ? 'none' : '';    // oculto en modo lectura
}

// mode: 'new' | 'edit' | 'view' (default: 'edit' si hay record, 'new' si no)
function openDrawer(entity, record = null, mode = null) {
  const effectiveMode = mode ?? (record ? 'edit' : 'new');
  App.drawer = { open: true, mode: effectiveMode, entity, record };

  const eyebrows = {
    libro:     'Catálogo · Libro',
    autor:     'Catálogo · Autor',
    editorial: 'Catálogo · Editorial',
  };
  $.drawerEyebrow.textContent = eyebrows[entity];

  // Inyecta el formulario (readonly cuando es vista)
  const readonly = effectiveMode === 'view';
  const formBuilders = { libro: buildLibroForm, autor: buildAutorForm, editorial: buildEditorialForm };
  $.drawerBody.innerHTML = formBuilders[entity](record, readonly);

  // Aplica visibilidad de botones y estado de campos
  toggleDrawerMode(effectiveMode);

  $.drawer.classList.remove('drawer-closed');
  $.drawer.classList.add('drawer-open');
  $.drawer.setAttribute('aria-hidden', 'false');

  if (!readonly) {
    setTimeout(() => $.drawerBody.querySelector('input, select, textarea')?.focus(), 320);
  }
}

function closeDrawer() {
  App.drawer.open = false;
  $.drawer.classList.remove('drawer-open');
  $.drawer.classList.add('drawer-closed');
  $.drawer.setAttribute('aria-hidden', 'true');
}

// Lee todos los campos del formulario y los devuelve como objeto plano
function getFormData() {
  const data = {};
  $.drawerBody.querySelectorAll('input, select, textarea').forEach(el => {
    if (el.name) data[el.name] = el.value;
  });
  return data;
}

/* ─────────────────────────────────────────────────────────────────────
   GUARDAR (POST / PATCH)
   Un solo handler para crear y actualizar. El modo del drawer
   determina el método HTTP y la URL.
   ───────────────────────────────────────────────────────────────────── */
async function handleSave() {
  const { entity, mode, record } = App.drawer;
  if (mode === 'view') return; // el botón debería estar oculto, pero por si acaso
  const data = getFormData();
  const base = { libro: '/api/books', autor: '/api/authors', editorial: '/api/publishers' }[entity];

  const res = mode === 'new'
    ? await apiFetch(base, 'POST', data)
    : await apiFetch(`${base}/${record.id}`, 'PATCH', data);

  if (res.status === 'success') {
    toast(mode === 'new' ? 'Registro creado.' : 'Registro actualizado.');
    closeDrawer();
    try {
      await VIEWS[App.currentView].load();
    } catch {
      // The save succeeded but the reload failed; warn so the user can refresh.
      toast('Guardado, pero no se pudo recargar la tabla. Recargá la página.', true);
    }
  } else {
    toast(`Error: ${res.message}`, true);
  }
}

/* ─────────────────────────────────────────────────────────────────────
   ELIMINAR — con modal de confirmación inyectado en el DOM
   Usamos una Promise para convertir un evento asíncrono (clic del
   usuario) en un flujo await-able limpio, sin callbacks anidados.
   ───────────────────────────────────────────────────────────────────── */
function confirmModal(message) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[70] flex items-center justify-center';
    overlay.style.cssText = 'background:rgba(10,10,10,0.35);backdrop-filter:blur(4px)';
    overlay.innerHTML = `
      <div class="bg-paper-50 rounded-xl shadow-drawer w-80 p-6 flex flex-col gap-5">
        <p class="text-[14px] text-ink-900 leading-snug">${esc(message)}</p>
        <div class="flex justify-end gap-2">
          <button id="_cancel"  class="px-3 py-1.5 text-[13px] text-ink-700 hover:bg-paper-150 rounded-md transition hairline-b">Cancelar</button>
          <button id="_confirm" class="px-3.5 py-1.5 text-[13px] font-medium bg-ink-900 text-paper-50 hover:bg-ink-800 rounded-md transition">Eliminar</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#_confirm').onclick = () => { overlay.remove(); resolve(true);  };
    overlay.querySelector('#_cancel').onclick  = () => { overlay.remove(); resolve(false); };
  });
}

async function handleDelete(entity, id) {
  const labels = { libro: 'este libro', autor: 'este autor', editorial: 'esta editorial' };
  const ok = await confirmModal(`¿Eliminar ${labels[entity]}? Esta acción no se puede deshacer.`);
  if (!ok) return;

  const base = { libro: '/api/books', autor: '/api/authors', editorial: '/api/publishers' }[entity];
  const res  = await apiFetch(`${base}/${id}`, 'DELETE');

  if (res.status === 'success') {
    toast('Registro eliminado.');
    if (App.drawer.open) closeDrawer();
    try {
      await VIEWS[App.currentView].load();
    } catch {
      toast('Eliminado, pero no se pudo recargar la tabla. Recargá la página.', true);
    }
  } else {
    toast(`No se pudo eliminar: ${res.message}`, true);
  }
}

/* ─────────────────────────────────────────────────────────────────────
   DELEGACIÓN DE EVENTOS en tablas
   Escuchamos en el contenedor padre (tbody) en lugar de en cada botón.
   Ventaja: los listeners sobreviven al re-render de las filas, ya que
   el tbody nunca se destruye, solo su innerHTML cambia.
   ───────────────────────────────────────────────────────────────────── */
function delegateTable(tbody, getArray) {
  tbody.addEventListener('click', e => {
    // Ignorar clics en checkboxes — no deben abrir el drawer
    if (e.target.type === 'checkbox') return;

    // Botones de acción rápida (editar/borrar) — tienen prioridad sobre el clic de fila
    const actionBtn = e.target.closest('button[data-action]');
    if (actionBtn) {
      const record = getArray().find(r => r.id === actionBtn.dataset.id);
      if (actionBtn.dataset.action === 'edit' && record) {
        openDrawer(actionBtn.dataset.entity, record, 'edit');
      } else if (actionBtn.dataset.action === 'delete') {
        handleDelete(actionBtn.dataset.entity, actionBtn.dataset.id);
      }
      return;
    }

    // Clic en cualquier otra parte de la fila → abrir en Modo View
    const row = e.target.closest('tr[data-id]');
    if (row) {
      const record  = getArray().find(r => r.id === row.dataset.id);
      const entity  = row.querySelector('[data-entity]')?.dataset.entity;
      if (record && entity) openDrawer(entity, record, 'view');
    }
  });
}

/* ─────────────────────────────────────────────────────────────────────
   BULK ACTIONS + SELECT ALL
   ───────────────────────────────────────────────────────────────────── */

// Devuelve los IDs de las filas seleccionadas en la vista activa
function getSelectedIds(view) {
  const tbody = RENDER_CONFIG[view].getTbody();
  return [...tbody.querySelectorAll('tr.row-selected[data-id]')].map(tr => tr.dataset.id);
}

// Muestra u oculta la barra de acciones masivas según la cantidad de seleccionados
function updateBulkBar() {
  const n = getSelectedIds(App.currentView).length;
  $.bulkBar.style.opacity       = n > 0 ? '1' : '0';
  $.bulkBar.style.pointerEvents = n > 0 ? 'auto' : 'none';
  $.bulkCount.textContent       = n;
}

// Desmarca todas las filas de la vista y resetea el master checkbox
function clearSelection(view) {
  const tbody = RENDER_CONFIG[view].getTbody();
  tbody.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.checked = false;
    cb.closest('tr')?.classList.remove('row-selected');
  });
  const masterCb = document.querySelector(`[data-select-all="${view}"]`);
  if (masterCb) { masterCb.checked = false; masterCb.indeterminate = false; }
  updateBulkBar();
}

async function handleBulkDelete() {
  const view = App.currentView;
  const ids  = getSelectedIds(view);
  if (!ids.length) return;

  const entityMap = { libros: 'libro', autores: 'autor', editoriales: 'editorial' };
  const labelMap  = { libro: 'libros', autor: 'autores', editorial: 'editoriales' };
  const entity    = entityMap[view];
  const baseMap   = { libro: '/api/books', autor: '/api/authors', editorial: '/api/publishers' };

  const ok = await confirmModal(
    `¿Eliminar ${ids.length} ${labelMap[entity]}? Esta acción no se puede deshacer.`
  );
  if (!ok) return;

  const results = await Promise.all(ids.map(id => apiFetch(`${baseMap[entity]}/${id}`, 'DELETE')));
  const failed  = results.filter(r => r.status !== 'success').length;

  if (failed > 0) {
    toast(`${ids.length - failed} eliminados, ${failed} fallaron.`, true);
  } else {
    toast(`${ids.length} registros eliminados.`);
  }

  try {
    await VIEWS[view].load();
  } catch {
    toast('Eliminado, pero no se pudo recargar la tabla. Recargá la página.', true);
  }
}

// Conecta el checkbox maestro del <thead> con los checkboxes del <tbody>.
// El tbody ELEMENT no cambia (solo su innerHTML), así que la delegación
// sobrevive a los re-renders; el master checkbox se resetea desde renderTable.
function wireSelectAll(view) {
  const masterCb = document.querySelector(`[data-select-all="${view}"]`);
  const tbody     = document.querySelector(`[data-tbody="${view}"]`);
  if (!masterCb || !tbody) return;

  // Master → filas: marcar/desmarcar todo + resaltar
  masterCb.addEventListener('change', () => {
    tbody.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.checked = masterCb.checked;
      cb.closest('tr')?.classList.toggle('row-selected', masterCb.checked);
    });
    updateBulkBar();
  });

  // Filas → master (delegado): sincronizar estado del master después de cada cambio
  tbody.addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    e.target.closest('tr')?.classList.toggle('row-selected', e.target.checked);

    const all     = [...tbody.querySelectorAll('input[type="checkbox"]')];
    const checked = all.filter(cb => cb.checked).length;
    masterCb.checked       = checked === all.length && all.length > 0;
    masterCb.indeterminate = checked > 0 && checked < all.length;
    updateBulkBar();
  });
}
