// Cálculo tomado de las hojas "Calculo" y "Resultados" del Excel.
function calcular(preguntas, respuestas) {
  if (respuestas.length !== preguntas.length || !preguntas.every((_, i) => [1,2,3,4,5].includes(respuestas[i]))) return null;
  const MARGEN = 5; // Guia!B7
  const areas = [1,2,3,4].map(a => {
    const suma = d => preguntas.reduce((s, p, i) => s + (p.a === a && p.d === d ? respuestas[i] : 0), 0);
    const interes = (suma('I') / 15 - 1) * 25;
    const habilidad = (suma('H') / 10 - 1) * 25;
    // 60% interés + 40% habilidad. Equivale a (suma de las 25) - 25: entero, así los empates son exactos.
    return { area: a, interes, habilidad, afinidad: suma('I') + suma('H') - 25 };
  });
  const orden = areas.map(x => x.afinidad).sort((a, b) => b - a);
  const max = orden[0];
  for (const x of areas) x.comparacion = x.afinidad === max ? 'Mayor afinidad' : max - x.afinidad <= MARGEN ? 'Cercana al máximo' : 'Explorar después';
  const lectura = max - orden[3] <= MARGEN ? 'Perfil poco diferenciado: explora las cuatro áreas.'
    : orden[1] === max ? 'Empate en el primer lugar: revisa todas las áreas empatadas.'
    : max - orden[1] <= MARGEN ? 'Hay áreas cercanas: compara las dos puntuaciones más altas.'
    : 'Hay una afinidad mayor; contrástala con experiencias reales.';
  return { areas, lectura };
}
if (typeof module !== 'undefined') module.exports = calcular;
