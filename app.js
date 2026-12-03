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
    <div class="botones"><a class="boton" href="directorio.html" target="_blank">Ver bachilleratos y carreras técnicas</a>
    <button class="sec" onclick="print()">Imprimir o guardar PDF</button></div>`;
  scrollTo(0, 0);
}
