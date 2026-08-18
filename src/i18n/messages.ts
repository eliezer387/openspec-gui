export type Locale = 'es' | 'en'

export type MessageParams = Record<string, string | number>

type Message = string | ((params: MessageParams) => string)

export const esMessages = {
  // language toggle
  'lang.toggleTitle': 'Cambiar idioma',

  // app header
  'app.loading': 'Leyendo…',
  'app.watch.requiresPicker': 'Auto-actualización requiere "Elegir carpeta"',
  'app.watch.pause': 'Pausar auto-actualización',
  'app.watch.resume': 'Activar auto-actualización',
  'app.watch.label': 'Auto-refresh',
  'app.pick.label': 'Elegir carpeta',
  'app.pick.openspec': 'Elegir carpeta openspec/',
  'app.pick.unsupported': 'Este navegador no soporta el selector de carpetas; usa drag & drop',

  // reconnect banner
  'app.reconnect.message': 'Reconecta tu carpeta para reactivar la auto-actualización.',
  'app.reconnect.button': 'Reconectar',
  'app.watch.oneShot':
    'Auto-actualización disponible con "Elegir carpeta". Con drag & drop la carpeta se lee una sola vez.',

  // project view
  'project.title': 'project.md',
  'project.empty': '_Sin contenido en project.md_',

  // landing
  'landing.title': 'Visualiza tus specs de OpenSpec',
  'landing.subtitle':
    'Arrastra tu carpeta openspec/ aquí o usa "Elegir carpeta" para explorar la estructura de specs y changes de forma gráfica.',

  // welcome / not found
  'welcome.loaded': (p) => `Repo cargado con ${p.count} spec${p.count === 1 ? '' : 's'}`,
  'welcome.hint': 'Selecciona un elemento en el panel lateral para inspeccionarlo.',
  'notFound.message': 'Elemento no encontrado en el repo cargado.',

  // drag overlay
  'drop.title': 'Suelta la carpeta openspec/',
  'drop.subtitle': 'Se leerán specs/ y changes/ de forma recursiva',

  // sidebar
  'sidebar.search': 'Buscar specs, cambios, tareas…',
  'sidebar.project': 'project.md',
  'sidebar.specs': 'Specs',
  'sidebar.changes': 'Cambios',
  'sidebar.archived': 'Archivados',
  'sidebar.noActiveChanges': 'Sin cambios activos',

  // spec view
  'spec.requirementsCount': (p) => `${p.count} requisito${p.count === 1 ? '' : 's'}`,
  'spec.requirements': 'Requisitos',
  'spec.noRequirements': 'Esta spec no define requisitos.',
  'spec.additionalInfo': 'Información adicional',

  // scenario / requirement card
  'scenario.stepsCount': (p) => `${p.count} paso${p.count === 1 ? '' : 's'}`,
  'scenario.noSteps': 'Sin pasos estructurados',

  // tasks view
  'tasks.completed': (p) => `${p.done}/${p.total} completadas`,
  'tasks.none': 'No hay tareas definidas.',
  'tasks.general': 'General',

  // delta view
  'delta.noSections': 'Delta sin secciones ADDED/MODIFIED/REMOVED.',
  'delta.requirementsCount': (p) => `${p.count} requisito${p.count === 1 ? '' : 's'}`,
  'delta.noRequirements': 'Sin requisitos.',

  // change view
  'change.tab.proposal': 'Propuesta',
  'change.tab.design': 'Diseño',
  'change.tab.tasks': 'Tareas',
  'change.tab.deltas': 'Specs delta',
  'change.copyPath': 'Copiar ruta',
  'change.archived': (p) => `Archivado ${p.date}`,
  'change.active': 'Activo',
  'change.emptyProposal': 'Este change no tiene proposal',
  'change.emptyDesign': 'Este change no tiene design',
  'change.emptyTasks': 'Este change no tiene tasks',
  'change.emptyDeltas': 'Este change no tiene delta specs',

  // search results
  'search.resultsFor': (p) => `Resultados para "${p.query}"`,
  'search.count': (p) => `${p.count} resultado${p.count === 1 ? '' : 's'}`,
  'search.empty': 'Sin coincidencias. Prueba con otros términos.',
  'search.kind.project': 'project.md',
  'search.kind.spec': 'Spec',
  'search.kind.requirement': 'Requisito',
  'search.kind.scenario': 'Escenario',
  'search.kind.change': 'Change',
  'search.kind.task': 'Tarea',
  'search.kind.delta': 'Delta',

  // theme toggle
  'theme.toLight': 'Cambiar a tema claro',
  'theme.toDark': 'Cambiar a tema oscuro',

  // copy button
  'copy.copy': 'Copiar',
  'copy.name': 'Copiar nombre',
} satisfies Record<string, Message>

export type MessageKey = keyof typeof esMessages

export const enMessages: Record<MessageKey, Message> = {
  // language toggle
  'lang.toggleTitle': 'Change language',

  // app header
  'app.loading': 'Reading…',
  'app.watch.requiresPicker': 'Auto-refresh requires "Choose folder"',
  'app.watch.pause': 'Pause auto-refresh',
  'app.watch.resume': 'Enable auto-refresh',
  'app.watch.label': 'Auto-refresh',
  'app.pick.label': 'Choose folder',
  'app.pick.openspec': 'Choose openspec/ folder',
  'app.pick.unsupported': 'This browser does not support the folder picker; use drag & drop',

  // reconnect banner
  'app.reconnect.message': 'Reconnect your folder to resume auto-refresh.',
  'app.reconnect.button': 'Reconnect',
  'app.watch.oneShot':
    'Auto-refresh is available with "Choose folder". With drag & drop the folder is read once.',

  // project view
  'project.title': 'project.md',
  'project.empty': '_No content in project.md_',

  // landing
  'landing.title': 'Visualize your OpenSpec specs',
  'landing.subtitle':
    'Drag your openspec/ folder here or use "Choose folder" to explore specs and changes graphically.',

  // welcome / not found
  'welcome.loaded': (p) => `Loaded repo with ${p.count} spec${p.count === 1 ? '' : 's'}`,
  'welcome.hint': 'Select an item in the sidebar to inspect it.',
  'notFound.message': 'Item not found in the loaded repo.',

  // drag overlay
  'drop.title': 'Drop the openspec/ folder',
  'drop.subtitle': 'specs/ and changes/ will be read recursively',

  // sidebar
  'sidebar.search': 'Search specs, changes, tasks…',
  'sidebar.project': 'project.md',
  'sidebar.specs': 'Specs',
  'sidebar.changes': 'Changes',
  'sidebar.archived': 'Archived',
  'sidebar.noActiveChanges': 'No active changes',

  // spec view
  'spec.requirementsCount': (p) => `${p.count} requirement${p.count === 1 ? '' : 's'}`,
  'spec.requirements': 'Requirements',
  'spec.noRequirements': 'This spec defines no requirements.',
  'spec.additionalInfo': 'Additional information',

  // scenario / requirement card
  'scenario.stepsCount': (p) => `${p.count} step${p.count === 1 ? '' : 's'}`,
  'scenario.noSteps': 'No structured steps',

  // tasks view
  'tasks.completed': (p) => `${p.done}/${p.total} completed`,
  'tasks.none': 'No tasks defined.',
  'tasks.general': 'General',

  // delta view
  'delta.noSections': 'Delta with no ADDED/MODIFIED/REMOVED sections.',
  'delta.requirementsCount': (p) => `${p.count} requirement${p.count === 1 ? '' : 's'}`,
  'delta.noRequirements': 'No requirements.',

  // change view
  'change.tab.proposal': 'Proposal',
  'change.tab.design': 'Design',
  'change.tab.tasks': 'Tasks',
  'change.tab.deltas': 'Delta specs',
  'change.copyPath': 'Copy path',
  'change.archived': (p) => `Archived ${p.date}`,
  'change.active': 'Active',
  'change.emptyProposal': 'This change has no proposal',
  'change.emptyDesign': 'This change has no design',
  'change.emptyTasks': 'This change has no tasks',
  'change.emptyDeltas': 'This change has no delta specs',

  // search results
  'search.resultsFor': (p) => `Results for "${p.query}"`,
  'search.count': (p) => `${p.count} result${p.count === 1 ? '' : 's'}`,
  'search.empty': 'No matches. Try different terms.',
  'search.kind.project': 'project.md',
  'search.kind.spec': 'Spec',
  'search.kind.requirement': 'Requirement',
  'search.kind.scenario': 'Scenario',
  'search.kind.change': 'Change',
  'search.kind.task': 'Task',
  'search.kind.delta': 'Delta',

  // theme toggle
  'theme.toLight': 'Switch to light theme',
  'theme.toDark': 'Switch to dark theme',

  // copy button
  'copy.copy': 'Copy',
  'copy.name': 'Copy name',
}

export const messages: Record<Locale, Record<MessageKey, Message>> = {
  es: esMessages,
  en: enMessages,
}