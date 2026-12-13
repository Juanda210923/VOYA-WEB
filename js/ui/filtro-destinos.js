(function () {
  const form = document.getElementById('search-form');
  const inputQ = document.getElementById('q');
  const selCat = document.getElementById('category');
  const selPre = document.getElementById('budget');
  const pills = document.querySelectorAll('.filter-pill');
  const tarjetas = document.querySelectorAll('#destinos-grid .destination-card');
  const vacio = document.getElementById('sin-resultados');

  if (!form || tarjetas.length === 0) return;

  function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  function filtrar() {
    const q = normalizar(inputQ.value);
    const cat = selCat.value;
    const pre = selPre.value;
    let visibles = 0;

    tarjetas.forEach(function (t) {
      const okTexto = normalizar(t.dataset.nombre).includes(q);
      const okCat = cat === 'todas' || t.dataset.categoria.split(' ').includes(cat);
      const okPre = pre === 'todos' || t.dataset.presupuesto === pre;
      const mostrar = okTexto && okCat && okPre;
      t.hidden = !mostrar;
      if (mostrar) visibles++;
    });

    vacio.hidden = visibles > 0;
    pills.forEach(function (p) {
      p.classList.toggle('active', p.dataset.categoria === cat);
    });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); filtrar(); });
  inputQ.addEventListener('input', filtrar);
  selCat.addEventListener('change', filtrar);
  selPre.addEventListener('change', filtrar);
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      selCat.value = p.dataset.categoria;
      filtrar();
    });
  });

  const destino = new URLSearchParams(window.location.search).get('destino');
  if (destino) inputQ.value = destino;

  filtrar();
})();
