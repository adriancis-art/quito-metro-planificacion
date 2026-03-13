import pdf from 'pdf-parse';
import { categorizeWorkOrder } from './categories.js';

// Known stations sorted by length descending to match longer names first
const STATIONS = [
  'SOLANDA - CARDENAL DE LA TORRE',
  'CARDENAL DE LA TORRE - RECREO',
  'LA MAGDALENA - SAN FRANCISCO',
  'ESTACIÓN CARDENAL DE LA TORRE',
  'QUITUMBE - MORAN VALVERDE',
  'MORAN VALVERDE - SOLANDA',
  'LA CAROLINA – IÑAQUITO',
  'LA CAROLINA - IÑAQUITO',
  'SAN FRANCISCO - ALAMEDA',
  'EL RECREO - MAGDALENA',
  'ESTACIÓN SAN FRANCISCO',
  'ESTACIÓN LA MAGDALENA',
  'ESTACIÓN LA CAROLINA',
  'ESTACIÓN LA PRADERA',
  'TALLERES Y COCHERAS',
  'ESTACIÓN IÑAQUITO',
  'ESTACIÓN JIPIJAPA',
  'ESTACIÓN LABRADOR',
  'ESTACIÓN QUITUMBE',
  'ESTACIÓN SOLANDA',
  'ESTACIÓN EL RECREO',
  'TÚNEL',
  'PLMQ',
];

// Known object descriptions to help split the concatenated text
const OBJECT_DESCRIPTIONS = [
  'NAVE DE TALLERES',
  'SUBESTACIÓN DE TRACCIÓN',
  'SECCIONADOR LÍNEA AÉREA (SLA)',
  'CUARTO BAJA TENSIÓN',
  'CUARTO TEC. ESC /CGBT',
  'CUARTO TEC. ESC/CGBT',
  'PLAYA DE VÍAS',
  'ÁREAS EXTERIORES DE NAVE',
  'POZO DE VENTILACIÓN',
  'ANDÉN 2',
  'ANDÉN 1',
];

export async function parsePDF(buffer) {
  const data = await pdf(buffer);
  const text = data.text;
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const workOrders = [];

  // Pattern handles concatenated text like: 112112/3/20268/3/202600:0023:30TALLERES...
  // IOT number (4-5 digits) followed immediately by date d/m/yyyy
  const iotPattern = /^(\d{4,5})(\d{1,2}\/\d{1,2}\/\d{4})(\d{1,2}\/\d{1,2}\/\d{4})(\d{1,2}:\d{2})(\d{1,2}:\d{2})(.+)/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(iotPattern);

    if (match) {
      const [, iotNumber, startDate, endDate, startTime, endTime, rest] = match;

      // Check next line for day assignment (LUNES, MARTES, etc.)
      let dayAssignment = '';
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim();
        const dayMatch = nextLine.match(/^(LUNES|MARTES|MIERCOLES|MIÉRCOLES|JUEVES|VIERNES|SABADO|SÁBADO|DOMINGO|LUN-MART|MART-VIERN|JUEV-VIER)/i);
        if (dayMatch) {
          dayAssignment = dayMatch[1];
        }
      }

      const parsed = parseRestOfLine(rest);

      const wo = {
        id: `IOT-${iotNumber}`,
        iotNumber: parseInt(iotNumber),
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        startTime,
        endTime,
        station: parsed.station,
        objectDescription: parsed.objectDescription,
        maintenanceDescription: parsed.maintenanceDescription,
        category: categorizeWorkOrder(parsed.maintenanceDescription),
        otNumber: parsed.otNumber || 'NA',
        dayAssignment,
        contractor: '',
        isAction: false,
        assignedPersonnel: []
      };

      workOrders.push(wo);
    }
  }

  return workOrders;
}

function parseRestOfLine(rest) {
  let station = '';
  let remaining = rest;

  // Match station (case-insensitive comparison)
  const upperRest = rest.toUpperCase();
  for (const s of STATIONS) {
    if (upperRest.startsWith(s.toUpperCase())) {
      station = s;
      remaining = rest.substring(s.length);
      break;
    }
  }

  if (!station) {
    // Fallback: try to find any station within the text
    for (const s of STATIONS) {
      const idx = upperRest.indexOf(s.toUpperCase());
      if (idx >= 0 && idx < 30) {
        station = rest.substring(idx, idx + s.length);
        remaining = rest.substring(idx + s.length);
        break;
      }
    }
  }

  // Try to find object description
  let objectDescription = '';
  const upperRemaining = remaining.toUpperCase();

  for (const obj of OBJECT_DESCRIPTIONS) {
    if (upperRemaining.startsWith(obj.toUpperCase())) {
      objectDescription = obj;
      remaining = remaining.substring(obj.length);
      break;
    }
  }

  if (!objectDescription) {
    // Try finding TÚNEL as object description
    if (upperRemaining.startsWith('TÚNEL') || upperRemaining.startsWith('TUNEL')) {
      objectDescription = 'TÚNEL';
      remaining = remaining.substring(objectDescription.length);
    }
  }

  // Extract OT number and IOT repeat from end
  // Pattern: repeated IOT number (4-5 digits) followed by OT number (6 digits) at the end
  let otNumber = 'NA';
  const otMatch = remaining.match(/(\d{4,5})(\d{6})$/);
  if (otMatch) {
    otNumber = otMatch[2];
    remaining = remaining.substring(0, remaining.length - otMatch[0].length);
  } else {
    // Check for just IOT repeat with NA
    const naMatch = remaining.match(/(\d{4,5})$/);
    if (naMatch) {
      remaining = remaining.substring(0, remaining.length - naMatch[0].length);
    }
  }

  const maintenanceDescription = remaining.trim();

  return { station, objectDescription, maintenanceDescription, otNumber };
}

function formatDate(dateStr) {
  const [day, month, year] = dateStr.split('/');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}
