/* ─────────────────────────────────────────────────────────────────────
   ESTADO GLOBAL
   Single source of truth: toda la UI lee de App, nunca de otros lados.
   Modificar App.data y re-renderizar garantiza consistencia perfecta.
   ───────────────────────────────────────────────────────────────────── */
const App = {
  currentView: 'libros',
  data: {
    libros:      [],
    autores:     [],
    editoriales: [],
  },
  isLoading: false,
  drawer: {
    open:   false,
    mode:   null,   // 'new' | 'edit' | 'view'
    entity: null,   // 'libro' | 'autor' | 'editorial'
    record: null,   // objeto en edición/vista (null si es nuevo)
  },
  sort:   { libros: '', autores: '', editoriales: '' },
  filter: { libros: '', autores: '', editoriales: '' },
};

/* ─────────────────────────────────────────────────────────────────────
   INICIALIZACIÓN
   Registramos todos los listeners y lanzamos la vista por defecto.
   Separar init() del código de módulo hace el flujo explícito y
   permite que las funciones se definan en cualquier orden arriba.
   ───────────────────────────────────────────────────────────────────── */
function init() {
  // ── Diagnóstico de arranque: verifica que todos los nodos del DOM existan ──
  // Si algún valor es null, el selector en $ no coincide con el HTML.
  const nullRefs = Object.entries($).filter(([, v]) => v === null || v === undefined);
  if (nullRefs.length > 0) {
    console.error('[init] ¡Referencias DOM nulas!', nullRefs.map(([k]) => k));
  }

  // ── Router: clics en el sidebar ──────────────────────────────────
  $.navItems.forEach(btn =>
    btn.addEventListener('click', () => navigate(btn.dataset.tab))
  );

  // ── Botones "Nuevo X" (topbar + vista vacía) ──────────────────────
  document.querySelectorAll('[data-open-drawer]').forEach(btn =>
    btn.addEventListener('click', () => {
      const entity = App.currentView === 'libros' ? 'libro'
                   : App.currentView === 'autores' ? 'autor'
                   : 'editorial';
      openDrawer(entity);
    })
  );

  // ── Búsqueda en tiempo real (keyup captura también Backspace/Delete) ──
  $.searchLibros.addEventListener('keyup',
    () => renderTable('libros', $.searchLibros.value));
  $.searchAutores.addEventListener('keyup',
    () => renderTable('autores', $.searchAutores.value));
  $.searchEditoriales.addEventListener('keyup',
    () => renderTable('editoriales', $.searchEditoriales.value));

  // ── Filtros por categoría ─────────────────────────────────────────
  $.filterLibros.addEventListener('change', () => {
    App.filter.libros = $.filterLibros.value;
    renderTable('libros', $.searchLibros.value);
  });
  $.filterAutores.addEventListener('change', () => {
    App.filter.autores = $.filterAutores.value;
    renderTable('autores', $.searchAutores.value);
  });
  $.filterEditoriales.addEventListener('change', () => {
    App.filter.editoriales = $.filterEditoriales.value;
    renderTable('editoriales', $.searchEditoriales.value);
  });

  // ── Ordenamiento ──────────────────────────────────────────────────
  $.sortLibros.addEventListener('change', () => {
    App.sort.libros = $.sortLibros.value;
    renderTable('libros', $.searchLibros.value);
  });
  $.sortAutores.addEventListener('change', () => {
    App.sort.autores = $.sortAutores.value;
    renderTable('autores', $.searchAutores.value);
  });
  $.sortEditoriales.addEventListener('change', () => {
    App.sort.editoriales = $.sortEditoriales.value;
    renderTable('editoriales', $.searchEditoriales.value);
  });

  // ── Drawer: guardar, modificar, eliminar y cerrar ───────────────────────────
  $.drawerSaveBtn.addEventListener('click', handleSave);
  $.drawerEditBtn.addEventListener('click', () => {
    // Transición de modo lectura → edición: reconstruye el form habilitado
    const { entity, record } = App.drawer;
    const formBuilders = { libro: buildLibroForm, autor: buildAutorForm, editorial: buildEditorialForm };
    $.drawerBody.innerHTML = formBuilders[entity](record, false);
    toggleDrawerMode('edit');
    setTimeout(() => $.drawerBody.querySelector('input')?.focus(), 50);
  });
  $.drawerDelete.addEventListener('click', () => {
    const { record, entity } = App.drawer;
    if (record) handleDelete(entity, record.id);
  });
  document.querySelectorAll('[data-close]').forEach(el =>
    el.addEventListener('click', closeDrawer)
  );

  // ── Atajos de teclado ─────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDrawer();
    }
    // N → abrir drawer de creación (solo cuando no hay un input activo)
    if ((e.key === 'n' || e.key === 'N') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      const entity = App.currentView === 'libros' ? 'libro'
                   : App.currentView === 'autores' ? 'autor'
                   : 'editorial';
      openDrawer(entity);
    }
    // ⌘K / Ctrl+K → focus en el buscador de la vista activa
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const searchMap = {
        libros:      $.searchLibros,
        autores:     $.searchAutores,
        editoriales: $.searchEditoriales,
      };
      searchMap[App.currentView]?.focus();
    }
  });

  // ── Delegación de eventos en tablas ──────────────────────────────
  delegateTable($.tbodyLibros,      () => App.data.libros);
  delegateTable($.tbodyAutores,     () => App.data.autores);
  delegateTable($.tbodyEditoriales, () => App.data.editoriales);

  // ── Select-All: conectar master checkbox con filas de cada tabla ──
  wireSelectAll('libros');
  wireSelectAll('autores');
  wireSelectAll('editoriales');

  // ── Barra de acciones masivas ─────────────────────────────────────
  $.bulkDeleteBtn.addEventListener('click', handleBulkDelete);
  $.bulkClearBtn.addEventListener('click', () => clearSelection(App.currentView));

  // ── Vista inicial ─────────────────────────────────────────────────
  navigate('libros');
}

init();
