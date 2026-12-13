//almacemiento en itinerario:
(function () {
  const CLAVE = 'voya_itinerario';
  const boton = document.getElementById('btn-itinerary');
  const dia = document.getElementById('dia-destino');
  const hora = document.getElementById('hora-destino');
  const hoy = new Date().toLocaleDateString('en-CA');


  function leer() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE));
      return datos && Array.isArray(datos.actividades) ? datos : null;
    } catch (error) {
      return null;
    }
  }

  const inicial = leer();
  if (inicial) {
    dia.min = inicial.inicio > hoy ? inicial.inicio : hoy;
    dia.max = inicial.fin;
    dia.value = dia.min <= dia.max ? dia.min : '';
  }
  
  
  function mostrarError(campo, mensaje) {
  const caja = document.getElementById('error-' + campo.id);
  if (caja) caja.textContent = mensaje;
  campo.classList.add('invalid');
  campo.setAttribute('aria-invalid', 'true');
}


  boton.addEventListener('click', function () {
    const viaje = leer();
    if (!viaje) {
      location.href = 'itinerario.html';
      return;
    }
    if (!dia.value || dia.value < dia.min || dia.value > dia.max || !hora.value) {
      mostrarError(selectDia,'Elige un día de tu viaje y una hora.');
      return;
    }


    const lugar = document.getElementById('dest-name').textContent.trim();
    const repetida = viaje.actividades.some(function (a) {
      return a.dia === dia.value && a.nombre === lugar;
    });


    if (!repetida) {
      viaje.actividades.push({ id: Date.now(), dia: dia.value, hora: hora.value, nombre: lugar });
      try {
        localStorage.setItem(CLAVE, JSON.stringify(viaje));
      } catch (error) {
        return;
      }
    }
    boton.textContent = '✔ En tu lista';
  });
})();