// Filtro por afinidad y ubicación, tomado de la hoja "Base planteles" del Excel.
function distanciaKm([lat1, lon1], [lat2, lon2]) {
  const rad = g => g * Math.PI / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))) * 10) / 10;
}
// Grupos: 0 UNAM, 1 IPN, 2 técnico sin examen, 3 general sin examen.
// IPN y técnicos solo si tienen carreras en alguna área de máxima afinidad.
function cercanos(planteles, origen, areasMax) {
  const lista = planteles.map(([grupo, nombre, institucion, municipio, colonia, lat, lon, carreras, mapa, fuente]) => ({
    grupo, nombre, institucion, municipio, colonia, mapa, fuente, km: distanciaKm(origen, [lat, lon]),
    carreras: areasMax.filter(a => carreras[a - 1]).map(a => ({ area: a, texto: carreras[a - 1] })),
  }));
  // sort() es estable: a igual distancia se respeta el orden de la tabla, como en el Excel.
  return [0, 1, 2, 3].map(g => lista.filter(p => p.grupo === g && (g === 0 || g === 3 || p.carreras.length)).sort((a, b) => a.km - b.km));
}
if (typeof module !== 'undefined') module.exports = cercanos;
