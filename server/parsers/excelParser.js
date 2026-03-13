import XLSX from 'xlsx';
import { categorizeWorkOrder } from './categories.js';

export function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  const columnMap = detectColumns(rows[0] || {});
  const workOrders = [];

  for (const row of rows) {
    const maintenanceDesc = String(row[columnMap.maintenanceDescription] || '');

    const wo = {
      id: `IOT-${row[columnMap.iotNumber] || Math.random().toString(36).substr(2, 6)}`,
      iotNumber: parseInt(row[columnMap.iotNumber]) || 0,
      startDate: formatExcelDate(row[columnMap.startDate]),
      endDate: formatExcelDate(row[columnMap.endDate]),
      startTime: String(row[columnMap.startTime] || ''),
      endTime: String(row[columnMap.endTime] || ''),
      station: String(row[columnMap.station] || ''),
      objectDescription: String(row[columnMap.objectDescription] || ''),
      maintenanceDescription: maintenanceDesc,
      category: categorizeWorkOrder(maintenanceDesc),
      otNumber: String(row[columnMap.otNumber] || 'NA'),
      dayAssignment: String(row[columnMap.dayAssignment] || ''),
      contractor: '',
      isAction: false,
      assignedPersonnel: []
    };

    if (wo.iotNumber > 0) {
      workOrders.push(wo);
    }
  }

  return workOrders;
}

function detectColumns(firstRow) {
  const keys = Object.keys(firstRow);
  const map = {
    iotNumber: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    station: '',
    objectDescription: '',
    maintenanceDescription: '',
    otNumber: '',
    dayAssignment: ''
  };

  for (const key of keys) {
    const lower = key.toLowerCase();
    if (lower.includes('# iot') || lower === 'iot') map.iotNumber = key;
    else if (lower.includes('fecha de fin') || lower.includes('fecha fin')) map.endDate = key;
    else if (lower.includes('fecha de') || lower.includes('fecha inicio')) map.startDate = key;
    else if (lower.includes('hora de fin') || lower.includes('hora fin')) map.endTime = key;
    else if (lower.includes('hora de') || lower.includes('hora inicio')) map.startTime = key;
    else if (lower.includes('estación') || lower.includes('estacion') || lower.includes('ubicación')) map.station = key;
    else if (lower.includes('descripción objeto') || lower.includes('descripcion objeto')) map.objectDescription = key;
    else if (lower.includes('descripción trabajos') || lower.includes('descripcion trabajos') || lower.includes('mantenimiento')) map.maintenanceDescription = key;
    else if (lower === 'ot' || lower.includes('# ot')) map.otNumber = key;
  }

  // Fallback to positional if headers not matched
  if (!map.iotNumber && keys.length >= 8) {
    map.iotNumber = keys[0];
    map.startDate = keys[1];
    map.endDate = keys[2];
    map.startTime = keys[3];
    map.endTime = keys[4];
    map.station = keys[5];
    map.objectDescription = keys[6];
    map.maintenanceDescription = keys[7];
  }

  return map;
}

function formatExcelDate(val) {
  if (!val) return '';
  if (typeof val === 'number') {
    // Excel serial date
    const date = XLSX.SSF.parse_date_code(val);
    if (date) {
      return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }
  }
  const str = String(val);
  // Try d/m/yyyy
  const match = str.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (match) {
    return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
  }
  return str;
}
