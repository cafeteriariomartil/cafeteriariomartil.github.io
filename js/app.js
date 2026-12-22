/* Carta digital Río Martil. Todo el contenido sale de data/carta.json y data/secciones.json. */
(function () {
  'use strict';

  var ALERGENOS = {
    gluten: 'Gluten', crustaceos: 'Crustáceos', huevos: 'Huevos', pescado: 'Pescado',
    cacahuetes: 'Cacahuetes', soja: 'Soja', lacteos: 'Lácteos', 'frutos-de-cascara': 'Frutos de cáscara',
    apio: 'Apio', mostaza: 'Mostaza', sesamo: 'Sésamo', sulfitos: 'Sulfitos', altramuces: 'Altramuces', moluscos: 'Moluscos'
  };

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function floron() {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'flor');
    s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#floron');
    s.appendChild(u);
    return s;
  }
  var moneda = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  var normalizar = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); };

  /* ---------- Portada e info ---------- */
  // Icono de Simple Icons (CC0)
  var ICONO_WHATSAPP = '<svg class="icono-wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

  function urlRed(valor, base) {
    valor = (valor || '').trim();
    if (!valor) return '';
    if (/^https?:\/\//i.test(valor)) return valor;
    return base + valor.replace(/^@/, '');
  }

  function pintarInfo(info) {
    var lemas = $('lemas');
    if (info.lema) lemas.appendChild(el('p', 'lema', info.lema));
    if (info.lema_ca) { var ca = el('p', 'lema-ca', info.lema_ca); ca.lang = 'ca'; lemas.appendChild(ca); }
    if (info.valores) lemas.appendChild(el('p', 'valores', info.valores));
    if (!lemas.children.length) lemas.style.minHeight = '0';

    var enlaces = $('enlaces');
    function enlace(texto, href) {
      var li = el('li'), a = el('a', null, texto);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      li.appendChild(a);
      enlaces.appendChild(li);
      return a;
    }
    var ig = urlRed(info.instagram, 'https://instagram.com/');
    if (ig) enlace('Instagram @' + info.instagram.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/$/, ''), ig);
    var tk = urlRed(info.tiktok, 'https://www.tiktok.com/@');
    if (tk) enlace('TikTok', tk);
    var wa = (info.whatsapp || '').replace(/[^\d+]/g, '');
    if (wa) {
      // wa.me quiere el número con prefijo y sin «+»; móvil español sin prefijo → 34
      var num = wa.charAt(0) === '+' ? wa.slice(1) : '34' + wa;
      var boton = enlace('WhatsApp ' + info.whatsapp, 'https://wa.me/' + num);
      boton.setAttribute('aria-label', 'WhatsApp ' + info.whatsapp + ', abre un chat con el local');
      boton.insertAdjacentHTML('afterbegin', ICONO_WHATSAPP);
    }
    if (info.direccion) {
      if (/^https:\/\//.test(info.maps || '')) enlace(info.direccion, info.maps);
      else { var d = el('li'); d.appendChild(el('span', null, info.direccion)); enlaces.appendChild(d); }
    }
    if (info.horario) {
      var h = el('li'); h.appendChild(el('span', null, info.horario)); enlaces.appendChild(h);
    }
    if (!enlaces.children.length) enlaces.style.minHeight = '0';

    if (info.valores) $('pie-lema').textContent = info.valores;
  }

  /* ---------- Visor de fotos ---------- */
  var abrirVisor = function () {};
  function botonFoto(img, nombre, grande, precio, cls) {
    var b = el('button', cls);
    b.type = 'button';
    b.setAttribute('aria-label', 'Ampliar foto de ' + nombre);
    b.setAttribute('aria-haspopup', 'dialog');
    b.appendChild(img);
    b.addEventListener('click', function () {
      abrirVisor(b, { src: grande || img.getAttribute('src'), reserva: img.getAttribute('src'), nombre: nombre, precio: precio });
    });
    return b;
  }

  function iniciarVisor() {
    // la <img> solo está en el documento con el visor abierto (una <img> sin src cuenta como rota)
    var foto = el('img');
    foto.id = 'visor-foto';
    foto.draggable = false;
    var dlg = $('visor'), escena = $('visor-escena'), cerrarBtn = $('visor-cerrar');
    var origen = null, volviendo = false, reserva = '';
    var s = 1, x = 0, y = 0; // zoom y desplazamiento de la foto
    var dedos = new Map(), gesto = null, movido = false;

    function pintar() { foto.style.transform = s === 1 && !x && !y ? '' : 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
    function reiniciar() { s = 1; x = 0; y = 0; dedos.clear(); gesto = null; movido = false; pintar(); }
    function limitar() {
      var mx = Math.max(0, (foto.offsetWidth * s - escena.clientWidth) / 2);
      var my = Math.max(0, (foto.offsetHeight * s - escena.clientHeight) / 2);
      x = Math.min(mx, Math.max(-mx, x));
      y = Math.min(my, Math.max(-my, y));
    }
    // un recargo con el visor abierto deja su entrada en el historial: se descarta
    if (history.state && history.state.visor) history.back();

    abrirVisor = function (boton, datos) {
      if (dlg.open || volviendo) return;
      origen = boton;
      boton.focus({ preventScroll: true }); // Safari no enfoca los botones al pulsarlos
      reiniciar();
      reserva = datos.reserva;
      foto.alt = datos.nombre;
      foto.src = datos.src;
      escena.appendChild(foto);
      $('visor-nombre').textContent = datos.nombre;
      $('visor-precio').textContent = datos.precio; // vacío en los banners de categoría
      history.scrollRestoration = 'manual';
      history.pushState({ visor: true }, '');
      document.documentElement.classList.add('visor-abierto');
      dlg.showModal();
    };
    foto.addEventListener('error', function () { if (reserva && foto.getAttribute('src') !== reserva) foto.src = reserva; });

    // todas las formas de cerrar pasan por aquí (X, Esc, fuera, deslizar, atrás)
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('visor-abierto');
      foto.remove();
      foto.removeAttribute('src');
      reiniciar();
      if (origen) origen.focus({ preventScroll: true });
      if (history.state && history.state.visor) { volviendo = true; history.back(); }
    });
    addEventListener('popstate', function () {
      volviendo = false;
      if (dlg.open && !(history.state && history.state.visor)) dlg.close();
    });
    cerrarBtn.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) {
      if (movido) { movido = false; return; }
      if (e.target !== foto && !cerrarBtn.contains(e.target)) dlg.close();
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); dlg.close(); }
      if (e.key === 'Tab') { e.preventDefault(); cerrarBtn.focus(); } // único control del visor
    });

    // gestos: dos dedos = zoom; un dedo = mover (ampliada) o deslizar hacia abajo para cerrar
    function medio() {
      var p = Array.from(dedos.values()), a = p[0], b = p[1] || p[0];
      var c = escena.getBoundingClientRect();
      return { x: (a.x + b.x) / 2 - c.left - c.width / 2, y: (a.y + b.y) / 2 - c.top - c.height / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
    }
    function empezar() {
      var m = medio();
      gesto = { m: m, s: s, x: x, y: y, n: dedos.size };
    }
    dlg.addEventListener('pointerdown', function (e) {
      if (cerrarBtn.contains(e.target)) return;
      if (!dedos.size) movido = false;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      empezar();
    });
    dlg.addEventListener('pointermove', function (e) {
      if (!dedos.has(e.pointerId) || !gesto) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      var m = medio(), dx = m.x - gesto.m.x, dy = m.y - gesto.m.y;
      if (dedos.size > 1 || Math.hypot(dx, dy) > 8) movido = true;
      if (!movido) return;
      if (gesto.n > 1) {
        s = Math.min(4, Math.max(1, gesto.s * m.d / (gesto.m.d || 1)));
        x = m.x - (gesto.m.x - gesto.x) * (s / gesto.s);
        y = m.y - (gesto.m.y - gesto.y) * (s / gesto.s);
        limitar();
      } else if (s > 1) {
        x = gesto.x + dx; y = gesto.y + dy;
        limitar();
      } else {
        x = 0; y = Math.max(0, dy);
      }
      pintar();
    });
    function soltar(e) {
      if (!dedos.delete(e.pointerId)) return;
      if (dedos.size) { empezar(); return; }
      gesto = null;
      if (s === 1) {
        if (y > 90 && e.type === 'pointerup') { dlg.close(); return; }
        x = 0; y = 0; pintar();
      }
    }
    dlg.addEventListener('pointerup', soltar);
    dlg.addEventListener('pointercancel', soltar);
  }

  /* ---------- Carta ---------- */
  function esFoto(p) { return !!p.img; }

  function pintarProducto(p, c) {
    var li = el('li', 'producto' + (p.disponible === false ? ' es-agotado' : '') + (esFoto(p) ? '' : ' sin-foto'));
    li.setAttribute('data-producto', '');
    li.setAttribute('data-buscar', normalizar([p.nombre, p.nombre_ca, p.descripcion, c.nombre, (p.opciones || []).join(' ')].join(' ')));

    if (esFoto(p)) {
      var img = el('img', 'foto');
      img.alt = '';
      // la miniatura tiene la proporción del recorte (entre 3:4 y 3:2), así la comida no se corta
      var r = Math.min(1.5, Math.max(0.75, p.img_ratio || 1));
      img.style.aspectRatio = String(r);
      if (p.img_ratio < 0.74) img.classList.add('entera');
      img.width = 88; img.height = Math.round(88 / r);
      img.loading = 'lazy';
      img.decoding = 'async';
      if (p.img_pos) img.style.objectPosition = p.img_pos;
      img.src = p.img;
      li.appendChild(botonFoto(img, p.nombre, p.img_grande, (p.desde ? 'desde ' : '') + moneda.format(p.precio), 'ver-foto'));
    }

    var cuerpo = el('div', 'cuerpo');
    var nombre = el('h4', 'nombre', p.nombre);
    (p.etiquetas || []).forEach(function (e) { nombre.appendChild(el('span', 'badge', e)); });
    if (p.disponible === false) nombre.appendChild(el('span', 'badge agotado', 'Agotado'));
    cuerpo.appendChild(nombre);
    if (p.nombre_ca) { var ca = el('p', 'nombre-ca', p.nombre_ca); ca.lang = 'ca'; cuerpo.appendChild(ca); }
    if (p.descripcion) cuerpo.appendChild(el('p', 'desc', p.descripcion));
    if (p.opciones && p.opciones.length) {
      var chips = el('ul', 'chips');
      chips.setAttribute('aria-label', 'Opciones');
      p.opciones.forEach(function (o) { chips.appendChild(el('li', null, o)); });
      cuerpo.appendChild(chips);
    }
    if (p.alergenos && p.alergenos.length) {
      var al = el('ul', 'alergenos');
      al.setAttribute('aria-label', 'Alérgenos');
      p.alergenos.forEach(function (a) { al.appendChild(el('li', null, ALERGENOS[a] || a)); });
      cuerpo.appendChild(al);
    }
    li.appendChild(cuerpo);

    var precio = el('p', 'precio');
    if (p.desde) precio.appendChild(el('span', 'desde', 'desde'));
    precio.appendChild(document.createTextNode(moneda.format(p.precio)));
    li.appendChild(precio);
    return li;
  }

  function pintarCategoria(c) {
    var s = el('section', 'categoria');
    s.setAttribute('data-categoria', c.id);
    var h = el('h3', 'cat-titulo', c.nombre);
    s.appendChild(h);
    if (c.subtitulo) s.appendChild(el('p', 'cat-sub', c.subtitulo));
    [c.img].concat(c.img_extra || []).filter(Boolean).forEach(function (src, i) {
      var b = el('img', 'banner');
      b.alt = '';
      // el banner tiene la proporción del recorte (img_ratio): la comida nunca se corta; las verticales se limitan en altura
      var r = Math.min(2.7, Math.max(0.75, (i === 0 ? c.img_ratio : (c.img_extra_ratio || [])[i - 1]) || 16 / 9));
      b.style.aspectRatio = String(r);
      b.width = Math.round(480 * Math.max(r, 1)); b.height = Math.round(b.width / r);
      b.loading = 'lazy';
      b.decoding = 'async';
      if (c.img_pos && i === 0) b.style.objectPosition = c.img_pos;
      if ((i === 0 ? c.img_ratio : (c.img_extra_ratio || [])[i - 1]) < 0.74) b.classList.add('entera');
      b.src = src;
      var boton = botonFoto(b, c.nombre, i === 0 ? c.img_grande : '', '', 'ver-banner' + (r < 1.2 ? ' alto' : ''));
      boton.style.setProperty('--r', String(r));
      s.appendChild(boton);
    });
    var ul = el('ul', 'productos');
    c.productos.forEach(function (p) { ul.appendChild(pintarProducto(p, c)); });
    s.appendChild(ul);
    if (c.extras && c.extras.length) {
      s.appendChild(el('p', 'cat-extras', c.extras.map(function (x) { return x.nombre + ' +' + moneda.format(x.precio); }).join(' · ')));
    }
    return s;
  }

  function pintarCarta(carta, secciones) {
    var main = $('carta');
    var porId = {};
    carta.categorias.forEach(function (c) { porId[c.id] = c; });
    var usadas = {};
    var lista = secciones.slice();
    var pildoras = $('nav-secciones');

    lista.forEach(function (sec) {
      var cats = sec.categorias.map(function (id) { usadas[id] = true; return porId[id]; }).filter(Boolean);
      if (!cats.length) return;
      sec.__cats = cats;
    });
    var huerfanas = carta.categorias.filter(function (c) { return !usadas[c.id]; });
    if (huerfanas.length) lista.push({ id: 'otros', nombre: 'Más', corto: 'Más', __cats: huerfanas });

    lista.forEach(function (sec) {
      if (!sec.__cats) return;
      var s = el('section', 'seccion');
      s.id = sec.id;
      s.setAttribute('data-seccion', sec.id);
      var cab = el('div', 'seccion-cab');
      var h2 = el('h2', 'seccion-titulo', sec.nombre);
      cab.appendChild(h2);
      cab.appendChild(floron());
      s.appendChild(cab);
      sec.__cats.forEach(function (c) { s.appendChild(pintarCategoria(c)); });
      main.insertBefore(s, $('sin-resultados'));

      var li = el('li'), a = el('a', null, sec.corto || sec.nombre);
      a.href = '#' + sec.id;
      a.setAttribute('data-nav', sec.id);
      li.appendChild(a);
      pildoras.appendChild(li);
    });
  }

  /* ---------- Buscador ---------- */
  function iniciarBuscador() {
    var q = $('q'), vacio = $('sin-resultados');
    q.addEventListener('input', function () {
      var t = normalizar(q.value);
      var total = 0;
      document.querySelectorAll('[data-producto]').forEach(function (p) {
        var ok = !t || p.getAttribute('data-buscar').indexOf(t) !== -1;
        p.hidden = !ok;
        if (ok) total++;
      });
      document.querySelectorAll('[data-categoria]').forEach(function (c) {
        c.hidden = !c.querySelector('[data-producto]:not([hidden])');
      });
      document.querySelectorAll('[data-seccion]').forEach(function (s) {
        s.hidden = !s.querySelector('[data-categoria]:not([hidden])');
      });
      vacio.hidden = total > 0;
      var main = $('carta'), tope = $('barra').offsetHeight;
      if (t && main.getBoundingClientRect().top < tope) window.scrollTo({ top: main.getBoundingClientRect().top + scrollY - tope, behavior: 'auto' });
    });
  }

  /* ---------- Navegación: altura de barra y sección activa ---------- */
  function iniciarNavegacion() {
    var barra = $('barra'), pildoras = $('nav-secciones');
    function medir() { document.documentElement.style.setProperty('--barra-h', barra.offsetHeight + 'px'); }
    medir();
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(barra);

    var enlaces = {};
    pildoras.querySelectorAll('a').forEach(function (a) { enlaces[a.getAttribute('data-nav')] = a; });
    var activa = null;
    function activar(id) {
      if (id === activa || !enlaces[id]) return;
      activa = id;
      Object.keys(enlaces).forEach(function (k) {
        if (k === id) enlaces[k].setAttribute('aria-current', 'true'); else enlaces[k].removeAttribute('aria-current');
      });
      var a = enlaces[id];
      pildoras.scrollTo({ left: a.offsetLeft - (pildoras.clientWidth - a.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function actualizar() {
      var linea = barra.offsetHeight + 40, elegida = null;
      document.querySelectorAll('[data-seccion]:not([hidden])').forEach(function (s) {
        if (s.getBoundingClientRect().top <= linea) elegida = s.id;
      });
      activar(elegida || (document.querySelector('[data-seccion]:not([hidden])') || {}).id);
    }
    var q = $('q'), lupa = $('lupa');
    // compacta al quedar fija y bajar; vuelve a su tamaño al subir arriba del todo
    function compactar() {
      if (scrollY <= 4) { barra.classList.remove('compacta'); if (!q.value) barra.classList.remove('buscando'); }
      else if (barra.getBoundingClientRect().top <= 0) barra.classList.add('compacta');
    }
    function buscando(si) {
      barra.classList.toggle('buscando', si);
      lupa.setAttribute('aria-expanded', si ? 'true' : 'false');
    }
    lupa.addEventListener('click', function () { buscando(true); q.focus(); });
    q.addEventListener('blur', function () { if (!q.value) buscando(false); });
    var pendiente = false;
    addEventListener('scroll', function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () { pendiente = false; compactar(); actualizar(); });
    }, { passive: true });
    q.addEventListener('input', function () { requestAnimationFrame(actualizar); });
    compactar();
    actualizar();
  }

  /* ---------- Leyenda de alérgenos ---------- */
  function pintarLeyenda() {
    $('leyenda-nota').textContent = 'Si tienes alguna alergia o intolerancia, avisa al personal antes de pedir.';
    var ul = $('leyenda-lista');
    Object.keys(ALERGENOS).forEach(function (k) { ul.appendChild(el('li', null, ALERGENOS[k])); });
  }

  /* ---------- Arranque ---------- */
  Promise.all([
    fetch('data/carta.json').then(function (r) { if (!r.ok) throw new Error('carta.json ' + r.status); return r.json(); }),
    fetch('data/secciones.json').then(function (r) { return r.ok ? r.json() : { secciones: [] }; })
  ]).then(function (res) {
    var carta = res[0], secciones = res[1].secciones || [];
    pintarInfo(carta.info || {});
    pintarCarta(carta, secciones);
    pintarLeyenda();
    iniciarBuscador();
    iniciarVisor();
    iniciarNavegacion();
    if (location.hash.length > 1) {
      var destino = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (destino) destino.scrollIntoView();
    }
  }).catch(function () {
    var p = el('p', 'aviso', 'No se pudo cargar la carta. Inténtalo de nuevo en unos segundos.');
    p.setAttribute('role', 'alert');
    $('carta').appendChild(p);
  });
})();
