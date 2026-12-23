// The app in two languages. English is written in index.html and app.js; this file holds the
// Spanish for each of those texts, and picks which one to show. Loaded before app.js.
(function () {
  'use strict';

  var KEY = 'ledger.lang';   // 'en' or 'es'; missing means "same as the phone"

  var ES = {
    // PIN
    'Enter your PIN': 'Escribe tu PIN',
    'Unlock with Face ID': 'Desbloquear con Face ID',
    'Delete last digit': 'Borrar el último número',
    'Forgot your PIN?': '¿Olvidaste tu PIN?',
    'Choose a 4-digit PIN.': 'Elige un PIN de 4 números.',
    'There’s no way to recover it. Forget it, and the app has to be wiped.': 'No se puede recuperar. Si lo olvidas, hay que borrar todo en la app.',
    'Wait {time}.': 'Espera {time}.',
    'That\'s not it.': 'Ese no es.',
    'Enter it again.': 'Escríbelo otra vez.',
    'Those didn\'t match. Start again.': 'No coinciden. Empieza otra vez.',
    'Change your PIN': 'Cambia tu PIN',
    'Enter your current PIN.': 'Escribe tu PIN actual.',
    'Enter a new 4-digit PIN.': 'Escribe un PIN nuevo de 4 números.',
    'PIN changed.': 'PIN cambiado.',
    'Reset the app?': '¿Borrar todo en la app?',
    'There is no way to recover a PIN. Resetting wipes every habit, streak, and entry on this device so you can start over. If you have a backup, you can restore it afterwards.': 'Un PIN no se puede recuperar. Esto borra todos los hábitos, rachas y registros de este dispositivo para que empieces de cero. Si tienes un respaldo, puedes restaurarlo después.',
    'Wipe and reset': 'Borrar todo',
    'Face ID is on.': 'Face ID está activado.',
    'Face ID is off.': 'Face ID está desactivado.',
    'Face ID wasn’t turned on.': 'Face ID no se activó.',
    'Face ID isn’t available here.': 'Face ID no está disponible aquí.',

    // Welcome
    'Make the days count': 'Haz que los días cuenten',
    'Every minute counts': 'Cada minuto cuenta',
    'Your streak starts when you stop.': 'Tu racha empieza cuando lo dejas.',
    'Slipped? Log it': '¿Recaíste? Anótalo',
    'Count restarts. History stays.': 'La cuenta empieza de nuevo. Tu historial se queda.',
    'Only on this iPhone': 'Solo en este iPhone',
    'No account. Nothing gets sent.': 'Sin cuenta. No se envía nada.',
    'Add your first habit': 'Agrega tu primer hábito',
    'Restore a backup': 'Restaurar un respaldo',

    // Home
    'Habits': 'Hábitos',
    'Lock now': 'Bloquear ahora',
    'Add a habit': 'Agregar un hábito',
    'Hold a habit for quick actions.': 'Mantén presionado un hábito para ver más opciones.',
    'Nothing here yet.': 'Aún no hay nada.',
    'Add something you’re quitting, or restore an archived habit from Settings.': 'Agrega algo que quieras dejar o recupera un hábito archivado desde Ajustes.',
    'I’m triggered': 'Tengo ganas',
    'Which one?': '¿Cuál?',
    '{name}, {streak} clean. Next goal {goal}, in {time}.': '{name}, {streak} sin recaer. Próxima meta: {goal}, en {time}.',
    '{name}, {streak} clean. Past every milestone.': '{name}, {streak} sin recaer. Todas las metas cumplidas.',
    'All reached': 'Todas cumplidas',
    '{goal} in {time}': '{goal} en {time}',

    // Time
    'day': 'día', 'days': 'días',
    'hour': 'hora', 'hours': 'horas',
    'minute': 'minuto', 'minutes': 'minutos',
    'second': 'segundo', 'seconds': 'segundos',
    'urge': 'impulso', 'urges': 'impulsos',
    'relapse': 'recaída', 'relapses': 'recaídas',
    'habit': 'hábito', 'habits': 'hábitos',
    'under a minute': 'menos de un minuto',
    '{time} clean': '{time} sin recaer',
    'today': 'hoy',
    'yesterday': 'ayer',
    '{n} days ago': 'hace {n} días',
    'a month ago': 'hace un mes',
    '{n} months ago': 'hace {n} meses',
    'a year ago': 'hace un año',
    '{n} years ago': 'hace {n} años',
    'Today': 'Hoy',
    'Yesterday': 'Ayer',
    'Never': 'Nunca',
    '1 day clean': '1 día sin recaer',
    '3 days clean': '3 días sin recaer',
    '1 week clean': '1 semana sin recaer',
    '2 weeks clean': '2 semanas sin recaer',
    '1 month clean': '1 mes sin recaer',
    '3 months clean': '3 meses sin recaer',
    '6 months clean': '6 meses sin recaer',
    '1 year clean': '1 año sin recaer',
    '1 day': '1 día',
    '3 days': '3 días',
    '1 week': '1 semana',
    '2 weeks': '2 semanas',
    '1 month': '1 mes',
    '3 months': '3 meses',
    '6 months': '6 meses',
    '1 year': '1 año',

    // A habit's page
    'Back': 'Atrás',
    'More': 'Más',
    'Best': 'Mejor',
    'Average': 'Promedio',
    'Relapses': 'Recaídas',
    'Relapse': 'Recaí',
    'Calendar': 'Calendario',
    'Patterns': 'Patrones',
    'Goals': 'Metas',
    'History': 'Historial',
    'Edit': 'Editar',
    'Archive': 'Archivar',
    'Delete': 'Eliminar',
    'Correct the start': 'Corregir el inicio',
    'Delete {name}?': '¿Eliminar {name}?',
    'This removes it and every entry in its history from this device. There is no undo. Archiving keeps the history if you would rather just hide it.': 'Se borra de este dispositivo con todo su historial y no se puede deshacer. Si solo quieres ocultarlo, archívalo y conservas el historial.',
    'Deleted.': 'Eliminado.',
    'Archive this habit?': '¿Archivar este hábito?',
    'It leaves the ledger but keeps its full history. You can bring it back from Settings at any time.': 'Sale de la lista, pero conserva todo su historial. Puedes recuperarlo cuando quieras desde Ajustes.',
    'Archived {name}.': 'Archivaste {name}.',
    'Undo': 'Deshacer',

    // Calendar
    'Previous month': 'Mes anterior',
    'Next month': 'Mes siguiente',
    'Tap a day to log or remove a relapse.': 'Toca un día para anotar o quitar una recaída.',
    'No relapses': 'Sin recaídas',
    '{date}, relapse': '{date}, recaída',
    '{date}, clean': '{date}, sin recaer',
    'Sun': 'Dom', 'Mon': 'Lun', 'Tue': 'Mar', 'Wed': 'Mié', 'Thu': 'Jue', 'Fri': 'Vie', 'Sat': 'Sáb',
    'Sunday': 'Domingo', 'Monday': 'Lunes', 'Tuesday': 'Martes', 'Wednesday': 'Miércoles', 'Thursday': 'Jueves', 'Friday': 'Viernes', 'Saturday': 'Sábado',

    // Patterns
    'Per month': 'Por mes',
    'Relapse days': 'Con recaída',
    'Days tracked': 'Días en total',
    'Nothing to compare yet.': 'Aún no hay nada que comparar.',
    'Urges': 'Impulsos',
    'Passed': 'Superados',
    'of {n}': 'de {n}',
    '{a} of {b} urges passed': '{a} de {b} impulsos superados',
    'nothing logged': 'nada anotado',
    'Morning': 'Mañana', 'Afternoon': 'Tarde', 'Evening': 'Noche', 'Night': 'Madrugada',
    'Time of day': 'Hora del día',
    'Urges and relapses by hour of the day': 'Impulsos y recaídas por hora del día',
    'Day of week': 'Día de la semana',
    'Urges and relapses by day of the week': 'Impulsos y recaídas por día de la semana',
    'Streaks': 'Rachas',
    'best {time}': 'mejor: {time}',
    'Streak lengths, oldest to newest': 'Duración de las rachas, de la más antigua a la más reciente',
    'NOW': 'HOY', 'BEST': 'MEJOR', 'SINCE': 'DESDE',
    'since {date}': 'desde el {date}',
    '{a} to {b}': 'del {a} al {b}',
    'Tap a stroke for its dates.': 'Toca una línea para ver sus fechas.',

    // Goals
    'Days': 'Días',
    'Name (optional)': 'Nombre (opcional)',
    'Goal name': 'Nombre de la meta',
    'Add goal': 'Agregar meta',
    'Reached {date}': 'Cumplida el {date}',
    'In {time}': 'En {time}',
    'reached {n}× before': 'cumplida {n}× antes',
    'Reached {n}× before': 'Cumplida {n}× antes',
    'Remove': 'Quitar',
    'Remove this goal?': '¿Quitar esta meta?',
    'Only the goal goes. Your streak and history are untouched.': 'Solo se quita la meta. Tu racha y tu historial no cambian.',
    'There is already a goal at {time}.': 'Ya hay una meta de {time}.',
    'Goal set at {time}.': 'Nueva meta: {time}.',
    'Reached {date}. Entered in your ledger.': 'Lo lograste el {date}. Ya está en tu historial.',
    'Entered in your ledger.': 'Ya está en tu historial.',
    'Noted': 'Listo',

    // History
    'No relapses on record. If one happens, log it here and the count simply restarts.': 'No hay recaídas. Si pasa, anótala aquí y la cuenta empieza de nuevo.',
    'Ended a streak of {time}': 'Terminó una racha de {time}',
    'Remove this entry?': '¿Quitar este registro?',
    'Remove this relapse?': '¿Quitar esta recaída?',
    'It comes off the history. If it was the most recent one, your current streak will be recalculated from the entry before it.': 'Se quita del historial. Si era la más reciente, tu racha actual se calcula desde el registro anterior.',
    'Entry removed.': 'Registro quitado.',

    // Relapse and start time
    'Log a relapse': 'Anotar una recaída',
    'Log a relapse on {date}?': '¿Anotar una recaída el {date}?',
    'The count restarts. Your history and best streak stay.': 'La cuenta empieza de nuevo. Tu historial y tu mejor racha se quedan.',
    'Add the time, as close as you remember.': 'Pon la hora, lo más cerca que recuerdes.',
    'Just now': 'Ahora mismo',
    'Earlier': 'Antes',
    'Log it': 'Anotar',
    'Logged. Counting from now.': 'Anotado. La cuenta empieza ahora.',
    'Logged. Counting from {date}.': 'Anotado. La cuenta empieza el {date}.',
    'Added to your history. Your streak hasn’t changed.': 'Agregado a tu historial. Tu racha no cambió.',
    'Undone. The streak is back.': 'Deshecho. Recuperaste tu racha.',
    'Undone.': 'Deshecho.',
    'Enter a date and time.': 'Pon una fecha y una hora.',
    'That\'s in the future. Pick a time up to now.': 'Eso es en el futuro. Elige una hora que ya haya pasado.',
    'When did the count really start?': '¿Cuándo empezó de verdad la cuenta?',
    'This sets the moment you actually stopped, so the count starts from there. Nothing is logged as a relapse.': 'Pon el momento en que de verdad lo dejaste y la cuenta empieza ahí. No se anota ninguna recaída.',
    'That is before your relapse on {date}, so the count would start there instead.': 'Eso es antes de tu recaída del {date}, así que la cuenta empezaría ahí.',
    'Start corrected.': 'Inicio corregido.',
    'Date': 'Fecha',
    'Time': 'Hora',

    // Add or edit a habit
    'Edit habit': 'Editar hábito',
    'What are you quitting?': '¿Qué quieres dejar?',
    'e.g. nicotine, doomscrolling, soda': 'p. ej. nicotina, redes sociales, refresco',
    'Icon': 'Ícono',
    'optional': 'opcional',
    'none': 'nada',
    'No mark': 'Sin ícono',
    'Why you’re quitting': 'Por qué lo dejas',
    'In your own words.': 'Con tus palabras.',
    'Shown back to you, and only you, when you tap “I’m triggered”.': 'Solo tú lo ves, cuando tocas “Tengo ganas”.',
    'Clean since': 'Sin recaer desde',
    'Leave as is to count from now. Set it earlier if you already stopped.': 'Déjalo así para contar desde ahora. Si ya lo habías dejado, pon la fecha.',
    'Give it a name, even a short one.': 'Ponle un nombre, aunque sea corto.',
    'That start is in the future. Pick a time up to now.': 'Ese inicio es en el futuro. Elige una hora que ya haya pasado.',
    'Saved.': 'Guardado.',
    'Added. The count is running.': 'Agregado. La cuenta ya empezó.',
    'Cancel': 'Cancelar',
    'Save': 'Guardar',
    'Close': 'Cerrar',
    'Done': 'Listo',
    'Add': 'Agregar',
    'Confirm': 'Confirmar',
    'Are you sure?': '¿Seguro?',

    // Streak card
    'Streak card': 'Tarjeta de racha',
    'Streak card for {name}': 'Tarjeta de racha de {name}',
    'Only what you see here goes in the image. Nothing else.': 'En la imagen solo va lo que ves aquí. Nada más.',
    'Only what you see here goes in the image.': 'En la imagen solo va lo que ves aquí.',
    'On iPhone, you can also press and hold it to save.': 'En iPhone también puedes mantenerla presionada para guardarla.',
    'Share': 'Compartir',
    'Save image': 'Guardar imagen',
    'Save image instead': 'Mejor guardar la imagen',
    '{name} streak': 'Racha de {name}',
    'streak': 'racha',

    // Triggered
    'Hold to breathe': 'Mantén para respirar',
    'Hold to go on': 'Mantén para seguir',
    'Breathe in': 'Inhala',
    'Hold': 'Sostén',
    'Breathe out': 'Exhala',
    'Round {a} of {b}': 'Ronda {a} de {b}',
    'Four rounds done.': 'Cuatro rondas completas.',
    'Another idea': 'Otra idea',
    'I’m steady': 'Ya estoy bien',
    'You stayed with it for {time}.': 'Aguantaste {time}.',
    'Splash cold water on your face': 'Échate agua fría en la cara',
    'Do 20 pushups': 'Haz 20 lagartijas',
    'Go for a walk outside': 'Sal a caminar',
    'Call or text someone you trust': 'Llama o escríbele a alguien de confianza',
    'Journal for 5 minutes': 'Escribe lo que sientes por 5 minutos',
    'Take a cold shower': 'Date un baño de agua fría',
    'Drink a full glass of water': 'Tómate un vaso de agua completo',
    'Stretch for 5 minutes': 'Estírate por 5 minutos',
    'Do one small chore': 'Haz una tarea pequeña de la casa',
    'Box breathing for 2 minutes': 'Respira en cuatro tiempos por 2 minutos',
    'Listen to one song, really listen to it': 'Escucha una canción con toda tu atención',
    'Tidy one small area': 'Ordena un espacio pequeño',
    'Learn something new': 'Aprende algo nuevo',
    'Read': 'Lee un rato',
    'Take five slow, deep breaths': 'Respira hondo y lento cinco veces',

    // Settings
    'Settings': 'Ajustes',
    'Main': 'Principal',
    'Privacy': 'Privacidad',
    'Change PIN': 'Cambiar PIN',
    'It locks by itself when you leave.': 'Se bloquea sola cuando sales.',
    'It locks when you close it, or after 5 minutes away.': 'Se bloquea al cerrarla o después de 5 minutos fuera.',
    'Show habit names': 'Mostrar nombres',
    'Off, your widgets only show numbers.': 'Si está apagado, tus widgets solo muestran números.',
    'When triggered': 'Cuando tengas ganas',
    'Ideas': 'Ideas',
    'Appearance': 'Apariencia',
    'Light': 'Claro',
    'Dark': 'Oscuro',
    'Language': 'Idioma',
    'Data': 'Datos',
    'Backup': 'Respaldo',
    'Archived': 'Archivados',
    'Everything stays on this iPhone, so keep a backup.': 'Todo se queda en este iPhone, así que guarda un respaldo.',
    'About': 'Acerca de',
    'Send feedback': 'Enviar comentarios',
    'Privacy policy': 'Política de privacidad',
    'Ex Habit tracks habits. It isn’t medical care.': 'Ex Habit lleva la cuenta de tus hábitos. No es atención médica.',
    'Version {n}': 'Versión {n}',
    'Restore': 'Restaurar',
    'Restore {name}': 'Restaurar {name}',
    'Restored: {name}': 'Restaurado: {name}',
    'Ex Habit feedback': 'Comentarios sobre Ex Habit',
    'Write to {address}': 'Escribe a {address}',
    'Copy': 'Copiar',
    'Address copied.': 'Dirección copiada.',

    // Ideas
    'Things to do instead': 'Qué hacer en su lugar',
    'One comes up when you tap “I’m triggered”. Keep the ones that work for you.': 'Sale una cuando tocas “Tengo ganas”. Quédate con las que te sirvan.',
    'Add your own': 'Agrega la tuya',
    'New activity': 'Nueva idea',
    'yours': 'tuya',
    'The list is empty, so "I’m triggered" will fall back to a breathing prompt. Add at least one idea.': 'La lista está vacía, así que “Tengo ganas” solo te va a pedir que respires. Agrega al menos una idea.',

    // Backup
    'Backup & restore': 'Respaldar y restaurar',
    'Your backup is a block of text. Keep it somewhere private: a password manager, a locked note. It contains everything, including your habit names.': 'Tu respaldo es un bloque de texto. Guárdalo en un lugar privado, como un administrador de contraseñas o una nota bloqueada. Incluye todo, también los nombres de tus hábitos.',
    'Your backup': 'Tu respaldo',
    'Copy backup text': 'Copiar respaldo',
    'Restore from a backup': 'Restaurar desde un respaldo',
    'Paste backup text here': 'Pega aquí el texto del respaldo',
    'Back up': 'Respaldar',
    'A month since your last backup.': 'Hace un mes de tu último respaldo.',
    'Your history only lives on this phone.': 'Tu historial solo está en este teléfono.',
    'Copied. Paste it somewhere private.': 'Copiado. Pégalo en un lugar privado.',
    'Couldn\'t copy automatically. Tap the box and copy by hand.': 'No se pudo copiar. Toca el cuadro y cópialo a mano.',
    'Paste your backup text first.': 'Primero pega el texto de tu respaldo.',
    'That doesn\'t read as backup text. Check that you copied all of it.': 'Eso no parece un respaldo. Revisa que lo hayas copiado completo.',
    'That doesn\'t look like an Ex Habit backup.': 'Eso no parece un respaldo de Ex Habit.',
    'Restore this backup?': '¿Restaurar este respaldo?',
    'Replace everything with this backup?': '¿Reemplazar todo con este respaldo?',
    'You get back {habits} and the PIN saved in it, which replaces the one you just made.': 'Recuperas {habits} y el PIN del respaldo, que reemplaza al que acabas de crear.',
    'You get back {habits}. The PIN you just made stays.': 'Recuperas {habits}. Se queda el PIN que acabas de crear.',
    'Everything on this device is replaced by the {habits} in the backup, including its PIN. There is no undo.': 'Todo lo que hay en este dispositivo se reemplaza con el respaldo ({habits}), incluido su PIN. No se puede deshacer.'
  };

  function phoneLang() {
    var native = window.QuitItNative && window.QuitItNative.language;
    return /^es\b/i.test(native || navigator.language || '') ? 'es' : 'en';
  }

  function pref() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    return saved === 'en' || saved === 'es' ? saved : 'auto';
  }

  function current() { return pref() === 'auto' ? phoneLang() : pref(); }

  var lang = current();

  // The phone's own region decides how dates look, unless it speaks another language.
  function locale() {
    var own = new Intl.DateTimeFormat().resolvedOptions().locale;
    return own.slice(0, 2) === lang ? undefined : (lang === 'es' ? 'es-MX' : 'en-US');
  }

  // text('Goal set at {time}.', { time: '3 days' })
  function text(english, values) {
    var out = lang === 'es' && Object.prototype.hasOwnProperty.call(ES, english) ? ES[english] : english;
    return values ? out.replace(/\{(\w+)\}/g, function (all, name) { return name in values ? values[name] : all; }) : out;
  }

  // The text written in index.html: remembered once in English, so it can change either way.
  var written = null;

  function collect() {
    written = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      var node = walker.currentNode, key = node.nodeValue.trim();
      if (key && ES[key]) written.push({ node: node, key: key, before: node.nodeValue.match(/^\s*/)[0], after: node.nodeValue.match(/\s*$/)[0] });
    }
    document.querySelectorAll('[aria-label], [placeholder]').forEach(function (node) {
      ['aria-label', 'placeholder'].forEach(function (attr) {
        var key = node.getAttribute(attr);
        if (key && ES[key]) written.push({ node: node, key: key, attr: attr });
      });
    });
  }

  function paint() {
    if (!written) collect();
    document.documentElement.lang = lang;
    written.forEach(function (w) {
      if (w.attr) w.node.setAttribute(w.attr, text(w.key));
      else w.node.nodeValue = w.before + text(w.key) + w.after;
    });
    document.documentElement.classList.remove('is-translating');
  }

  function setPref(value) {
    try {
      if (value === 'auto') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, value);
    } catch (e) {}
    lang = current();
    paint();
  }

  // Never show a flash of English first.
  if (lang === 'es') document.documentElement.classList.add('is-translating');

  window.QuitItLang = { es: ES, text: text, locale: locale, pref: pref, setPref: setPref, paint: paint, current: function () { return lang; } };
})();
