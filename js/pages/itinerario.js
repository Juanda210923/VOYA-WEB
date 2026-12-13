// Itinerario completo
(function () {
  const CLAVE = 'voya_itinerario';
  const MAX_DIAS = 31;

  const formViaje = document.getElementById('trip-form');
  const formActividad = document.getElementById('activity-form');
  const destino = document.getElementById('trip-destination');
  const inicio = document.getElementById('trip-start');
  const fin = document.getElementById('trip-end');
  const selectDia = document.getElementById('activity-day');
  const hora = document.getElementById('activity-time');
  const nombre = document.getElementById('activity-name');
  const lista = document.getElementById('itinerary-list');
  const vacio = document.getElementById('itinerary-empty');
  const titulo = document.getElementById('plan-title');

  //Leer y guardar
  function leer() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE));
      return datos && Array.isArray(datos.actividades) ? datos : null;
    } catch (error) {
      return null;
    }
  }


  let viaje = leer(); //estado: los datos actuales de la página


  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(viaje));
    } catch (error) {
      alert('No se pudo guardar en este navegador.');
    }
  }

  // Fechas en UTC
  function calcularDias(desde, hasta) {
    const dias = [];
    const fecha = new Date(desde + 'T00:00:00Z');
    const ultima = new Date(hasta + 'T00:00:00Z');
    while (fecha <= ultima && dias.length <= MAX_DIAS) {
      dias.push(fecha.toISOString().slice(0, 10));
      fecha.setUTCDate(fecha.getUTCDate() + 1);
    }
    return dias;
  }


  function formatear(dia) {
    return new Date(dia + 'T00:00:00Z').toLocaleDateString('es-CO', {
      weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'
    });
  }
  
  
  //pintar
  function crear(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    elemento.className = clase;
    if (texto) elemento.textContent = texto; // textContent evita inyectar HTML
    return elemento;
  }

  function pintar() {
    lista.innerHTML = '';
    selectDia.innerHTML = '';
    selectDia.add(new Option(viaje ? 'Elige un día' : 'Primero guarda tu viaje', ''));
    vacio.hidden = Boolean(viaje && viaje.actividades.length);
    titulo.textContent = viaje ? 'Plan de viaje: ' + viaje.destino : 'Plan de viaje';
    if (!viaje) return;

    destino.value = viaje.destino;
    inicio.value = viaje.inicio;
    fin.value = viaje.fin;

    calcularDias(viaje.inicio, viaje.fin).forEach(function (dia, i) {
      const etiqueta = 'Día ' + (i + 1) + ': ' + formatear(dia);
      selectDia.add(new Option(etiqueta, dia));

      const actividades = viaje.actividades
        .filter(function (a) { return a.dia === dia; })
        .sort(function (a, b) { return a.hora.localeCompare(b.hora); });
      if (!actividades.length) return;

      const bloque = crear('article', 'day');
      bloque.appendChild(crear('h3', 'day__title', etiqueta));
      actividades.forEach(function (a) {
        const fila = crear('div', 'activity');
        const quitar = crear('button', 'btn btn--outline btn--small', 'Eliminar');
        quitar.type = 'button';
        quitar.setAttribute('aria-label', 'Eliminar ' + a.nombre);
        quitar.addEventListener('click', function () { eliminar(a.id); });
        fila.append(crear('span', 'activity__time', a.hora), crear('span', 'activity__name', a.nombre), quitar);
        bloque.appendChild(fila);
      });
      lista.appendChild(bloque);
    });
  }

  //Acciones
  function eliminar(id) {
    viaje.actividades = viaje.actividades.filter(function (a) { return a.id !== id; });
    guardar();
    pintar();
  }

function mostrarError(campo, mensaje) {
  const caja = document.getElementById('error-' + campo.id);
  if (caja) caja.textContent = mensaje;
  campo.classList.add('invalid');
  campo.setAttribute('aria-invalid', 'true');
}

  formViaje.addEventListener('submit', function (evento) {
    evento.preventDefault();//evita que la página se recargue
    const lugar = destino.value.trim();
    if (!lugar) return mostrarError(destino,'Escribe un destino.');
    if (fin.value < inicio.value) return mostrarError(fin,'El regreso no puede ser antes del inicio.');
    if (calcularDias(inicio.value, fin.value).length > MAX_DIAS) {
      return mostrarError(fin,'El viaje puede durar máximo ' + MAX_DIAS + ' días.');
    }

//validación por fecha
const hoy = new Date().toLocaleDateString('en-CA');

    if (inicio.value < hoy || fin.value < hoy) {
      mostrarError(inicio,'No puedes elegir fechas anteriores a hoy.');
      return;
    }
    if (fin.value < inicio.value) {
      mostrarError(fin,'La fecha final no puede ser anterior a la inicial.');
      return;
    }
    
    const anteriores = viaje ? viaje.actividades : [];
    const dentro = anteriores.filter(function (a) { return a.dia >= inicio.value && a.dia <= fin.value; });
    
    viaje = { destino: lugar, inicio: inicio.value, fin: fin.value, actividades: dentro };
    guardar();
    pintar();
  });

  formActividad.addEventListener('submit', function (evento) {
    evento.preventDefault();
    const texto = nombre.value.trim();
    if (!viaje) return mostrarError(selectDia,'Primero guarda tu viaje.');
    if (!texto) return mostrarError(nombre,'Escribe la actividad.');

    viaje.actividades.push({ id: Date.now(), dia: selectDia.value, hora: hora.value, nombre: texto });
    guardar();
    const diaElegido = selectDia.value;
    formActividad.reset();
    pintar();
    selectDia.value = diaElegido;// agregar varias el mismo día
  });

  pintar();
})();
