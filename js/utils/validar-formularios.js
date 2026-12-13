// Validación reutilizable: funciona en cualquier <form data-validar>
// Usa la API de validación del navegador (campo.validity) y mensajes propios.
(function () {
  const formularios = document.querySelectorAll('form[data-validar]');

  // Traduce el estado técnico del campo a un mensaje
  function mensajeDe(campo) {
    const v = campo.validity;
    if (v.valueMissing) return 'Este campo es obligatorio.';
    if (v.typeMismatch) return 'Escribe un correo válido, por ejemplo tu@correo.com.';
    if (v.patternMismatch) return campo.dataset.mensaje || 'El formato no es válido.';
    if (v.tooShort) return 'Debe tener mínimo ' + campo.minLength + ' caracteres.';
    if (v.rangeOverflow) return campo.dataset.mensajeMax || 'La fecha no puede ser futura.';
    if (v.rangeUnderflow) return 'La fecha no es válida.';
    return campo.validationMessage;
  }

  // Crea (una sola vez) el <small> donde se escribe el error de cada campo.
  function cajaError(campo) {
    let caja = document.getElementById('error-' + campo.id);
    if (!caja) {
      caja = document.createElement('small');
      caja.id = 'error-' + campo.id;
      caja.className = 'form-error';
      caja.setAttribute('role', 'alert');
      campo.insertAdjacentElement('afterend', caja);
      campo.setAttribute('aria-describedby', caja.id);
    }
    return caja;
  }

  // Valida un campo, muestra u oculta su error
  function validarCampo(campo) {
    const caja = cajaError(campo);
    const valido = campo.checkValidity();
    caja.textContent = valido ? '' : mensajeDe(campo);
    campo.classList.toggle('invalid', !valido);
    campo.setAttribute('aria-invalid', String(!valido));
    return valido;
  }

  formularios.forEach(function (form) {
    const campos = Array.from(form.elements).filter(function (el) {
      return el.id && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    });

    // no se permiten fechas futuras.
    const hoy = new Date().toISOString().split('T')[0];
    form.querySelectorAll('input[type="date"][data-sin-futuro]').forEach(function (fd) {
      fd.max = hoy;
    });

    campos.forEach(function (campo) {
      campo.addEventListener('blur', function () { validarCampo(campo); });
      // Mientras escribe, solo revalida si ya tenía error
      campo.addEventListener('input', function () {
        if (campo.classList.contains('invalid')) validarCampo(campo);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const invalidos = campos.filter(function (c) { return !validarCampo(c); });

      const estado = form.querySelector('.form-estado');
      if (invalidos.length > 0) {
        invalidos[0].focus();
        if (estado) estado.hidden = true;
        e.stopImmediatePropagation();// no ejecuta itinerario.js
        return;
      }
      
      if (form.hasAttribute('data-conservar')) return; // no limpia el formulario
      
      // Todo correcto
      if (estado) estado.hidden = false;
      form.reset();
    });
  });
})();
        
