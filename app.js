const $ = id => document.getElementById(id);
const POR_PAGINA = 10;
const ESCALA = {
  I: ['Nada', 'Poco', 'Algo', 'Bastante', 'Mucho'],
  H: ['Mucha dificultad', 'Con dificultad', 'Con algo de ayuda', 'Con facilidad', 'Mucha facilidad'],
};
const { preguntas, areas, actividades, consejos, aviso } = DATOS;
const respuestas = Array(preguntas.length).fill(null); // solo en memoria
let pagina = 0;
$('aviso').textContent = aviso;

function pintarPagina() {
  const desde = pagina * POR_PAGINA;
  $('lista').innerHTML = preguntas.slice(desde, desde + POR_PAGINA).map((p, j) => {
    const i = desde + j;
    return `<fieldset class="tarjeta"><legend>${i + 1}. ${p.t}</legend><div class="opciones">${ESCALA[p.d].map((texto, v) =>
      `<label><input type="radio" name="p${i}" value="${v + 1}" ${respuestas[i] === v + 1 ? 'checked' : ''}><span><b>${v + 1}</b>${texto}</span></label>`).join('')}</div></fieldset>`;
  }).join('');
  $('atras').disabled = pagina === 0;
  $('sigue').textContent = desde + POR_PAGINA >= preguntas.length ? 'Ver resultados' : 'Siguiente';
  $('error').textContent = '';
  avance();
  scrollTo(0, 0);
}
function avance() {
  const n = respuestas.filter(Boolean).length;
  $('barra').value = n;
  $('cuenta').textContent = `${n} de ${preguntas.length}`;
}

$('empezar').onclick = () => { $('inicio').hidden = true; $('test').hidden = false; pintarPagina(); };
$('atras').onclick = () => { pagina--; pintarPagina(); };
$('test').onchange = e => { respuestas[+e.target.name.slice(1)] = +e.target.value; $('error').textContent = ''; avance(); };
$('test').onsubmit = e => {
  e.preventDefault();
  const desde = pagina * POR_PAGINA;
  const falta = respuestas.findIndex((r, i) => i >= desde && i < desde + POR_PAGINA && !r);
  if (falta >= 0) {
    $('error').textContent = `Te falta contestar la pregunta ${falta + 1}.`;
    document.getElementsByName('p' + falta)[0].focus();
    return;
  }
  if (desde + POR_PAGINA < preguntas.length) { pagina++; pintarPagina(); } else mostrar();
};
// Avisa antes de perder las respuestas al cerrar o recargar.
addEventListener('beforeunload', e => { if (!$('test').hidden && respuestas.some(Boolean)) e.preventDefault(); });

function mostrar() {
  const r = calcular(preguntas, respuestas);
  const mayores = r.areas.filter(a => a.comparacion === 'Mayor afinidad');
  const n = x => Math.round(x * 10) / 10;
  $('test').hidden = true;
  $('resultado').hidden = false;
  $('resultado').innerHTML = `
    <h2>Tu perfil de afinidad</h2>
    <div class="tarjeta destacado">${mayores.map(a => `<p>Área ${a.area}: ${areas[a.area - 1]}</p>`).join('')}<small>${r.lectura}</small></div>
    ${[...r.areas].sort((x, y) => y.afinidad - x.afinidad).map(a => `<div class="tarjeta"><h3>Área ${a.area}: ${areas[a.area - 1]}</h3>
      <div class="medida"><span style="width:${a.afinidad}%"></span></div>
      <p><b>Afinidad ${a.afinidad}</b> · Interés ${n(a.interes)} · Habilidad ${n(a.habilidad)} · ${a.comparacion}</p>
      <p><small>Para explorar: ${actividades[a.area - 1]}</small></p></div>`).join('')}
    <p><small>Índices de 0 a 100: resumen de tus respuestas, no porcentaje de éxito ni probabilidad de ingreso.</small></p>
    <div class="tarjeta"><h3>Qué hacer con tu resultado</h3>${consejos.map(c => `<p>${c.replace(/^\d+\.\s*/, '')}</p>`).join('')}</div>
    <div class="tarjeta"><h3>Planteles cerca de ti</h3>
      <p>Elige dónde vives para ver las opciones más cercanas según tu afinidad. La ubicación no cambia tu puntuación y no se guarda.</p>
      <div class="ubicacion"><label>Alcaldía o municipio<select id="muni"><option value="">Selecciona…</option>${Object.keys(LUGARES.colonias).map(m => `<option>${m}</option>`).join('')}</select></label>
      <label>Colonia<select id="colonia" disabled><option value="">Selecciona…</option></select></label></div>
      <p><small>Si no aparece tu colonia, elige una cercana.</small></p></div>
    <div id="planteles" aria-live="polite"></div>
    <div class="botones"><a class="boton" href="directorio.html" target="_blank">Ver el directorio completo</a>
    <button class="sec" onclick="print()">Imprimir o guardar PDF</button></div>`;
  const areasMax = mayores.map(a => a.area);
  $('muni').onchange = () => {
    const lista = LUGARES.colonias[$('muni').value] || [];
    $('colonia').innerHTML = '<option value="">Selecciona…</option>' + lista.map(c => `<option>${c}</option>`).join('');
    $('colonia').disabled = !lista.length;
    $('planteles').innerHTML = '';
  };
  $('colonia').onchange = () => pintarPlanteles($('colonia').value, areasMax);
  scrollTo(0, 0);
}
const GRUPOS = [
  ['UNAM', 'Bachillerato general. Requiere examen de ingreso.'],
  ['IPN · con carreras afines', 'Requiere examen de ingreso; el ingreso no garantiza una especialidad.'],
  ['Bachillerato técnico afín · sin examen', 'Sin examen según la oferta 2026.'],
  ['Bachillerato general · sin examen', 'Se ordenan solo por cercanía porque ofrecen formación amplia.'],
];
function pintarPlanteles(colonia, areasMax) {
  if (!colonia) { $('planteles').innerHTML = ''; return; }
  const origen = LUGARES.cp[(colonia.match(/CP (\d{5})/) || [])[1]];
  if (!origen) { $('planteles').innerHTML = '<p class="tarjeta">No hay coordenadas para esa colonia. Elige una cercana.</p>'; return; }
  $('planteles').innerHTML = cercanos(LUGARES.planteles, origen, areasMax).map((lista, g) => `
    <div class="tarjeta"><h3>${GRUPOS[g][0]}</h3><p><small>${GRUPOS[g][1]}</small></p>
    ${lista.slice(0, 3).map(p => `<div class="plantel"><b>${p.nombre}</b> · ${p.km} km<br><small>${p.institucion} · ${p.colonia ? p.colonia + ', ' : ''}${p.municipio}</small>
      ${g === 1 || g === 2 ? p.carreras.map(c => `<br><small>Área ${c.area}: ${c.texto}</small>`).join('') : ''}
      <br><a href="${p.mapa}" target="_blank" rel="noopener">Ver mapa</a> · <a href="${p.fuente}" target="_blank" rel="noopener">Fuente 2026</a></div>`).join('') || '<p>No hay planteles afines con ubicación utilizable.</p>'}</div>`).join('')
    + '<p><small>Distancia estimada en línea recta entre zonas postales, no es el trayecto real. Verifica oferta y requisitos; sin examen no garantiza lugar.</small></p>';
}
