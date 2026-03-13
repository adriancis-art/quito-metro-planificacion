const CATEGORIES = [
  { key: 'inspeccion_tecnica', label: 'Inspección técnica de equipos', keywords: ['inspección técnica', 'inspeccion tecnica'] },
  { key: 'mant_equipo', label: 'Mantenimiento de equipo', keywords: ['mantenimiento de equipo', 'celda cc', 'celda mt', 'equipos bt', 'equipo sla', 'cgbt'] },
  { key: 'mant_ventilacion', label: 'Mantenimiento de sistema de ventilación', keywords: ['ventilación', 'ventilacion', 'ductos aereos'] },
  { key: 'mant_catenaria', label: 'Mantenimiento de catenaria', keywords: ['catenaria'] },
  { key: 'mant_modulo', label: 'Mantenimiento de módulo normal/socorro', keywords: ['módulo normal', 'modulo normal', 'socorro'] },
  { key: 'mant_preventivo', label: 'Mantenimiento preventivo y correctivo', keywords: ['preventivo', 'correctivo', 'iluminación y fuerza', 'iluminacion y fuerza'] },
  { key: 'mant_alimentador', label: 'Mantenimiento de alimentador', keywords: ['alimentador'] },
  { key: 'inspeccion_seguridad', label: 'Inspección y supervisión de seguridad', keywords: ['supervisión de seguridad', 'supervision de seguridad'] },
  { key: 'reabastecimiento', label: 'Reabastecimiento de combustible', keywords: ['reabastecimiento', 'combustible'] },
  { key: 'mant_ferrocamion', label: 'Mantenimiento del ferrocamión', keywords: ['ferrocamion', 'ferrocamión', 'ferro camion'] },
  { key: 'inspeccion_visual', label: 'Inspección visual', keywords: ['inspección visual', 'inspeccion visual'] },
  { key: 'recoleccion_desechos', label: 'Recolección de desechos', keywords: ['recolección', 'recoleccion', 'desechos', 'clasificación'] },
  { key: 'atencion_incidencias', label: 'Atención de incidencias', keywords: ['incidencias', 'atención de incidencias'] },
  { key: 'limpieza', label: 'Limpieza', keywords: ['limpieza'] },
  { key: 'mant_pruebas', label: 'Mantenimiento y pruebas', keywords: ['pruebas y carga', 'pick up'] },
];

export function categorizeWorkOrder(description) {
  if (!description) return 'Sin categoría';
  const lower = description.toLowerCase();

  for (const cat of CATEGORIES) {
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) {
        return cat.label;
      }
    }
  }

  return 'Otro';
}

export function getAllCategories() {
  return CATEGORIES.map(c => c.label);
}
