/**
 * Motor de alertas para detección de conflictos en la programación
 */

export function generateAlerts(workOrders, personnel) {
  const actionItems = workOrders.filter(wo => wo.isAction);
  const alerts = [];

  // 1. Overallocation: personnel assigned more than maxWeeklyHours
  alerts.push(...checkOverallocation(actionItems, personnel));

  // 2. Schedule conflicts: same person assigned to overlapping time slots
  alerts.push(...checkScheduleConflicts(actionItems, personnel));

  // 3. Skill mismatch: assigned person lacks skills for the work order category
  alerts.push(...checkSkillMismatch(actionItems, personnel));

  return alerts;
}

function checkOverallocation(workOrders, personnel) {
  const alerts = [];
  const hoursPerPerson = {};

  for (const wo of workOrders) {
    const hours = calculateHours(wo.startTime, wo.endTime, wo.startDate, wo.endDate);
    for (const pid of wo.assignedPersonnel) {
      hoursPerPerson[pid] = (hoursPerPerson[pid] || 0) + hours;
    }
  }

  for (const [personId, totalHours] of Object.entries(hoursPerPerson)) {
    const person = personnel.find(p => p.id === personId);
    if (person && totalHours > person.maxWeeklyHours) {
      alerts.push({
        type: 'overallocation',
        severity: 'high',
        icon: '⚠',
        message: `${person.name} tiene ${Math.round(totalHours)}h asignadas (máx: ${person.maxWeeklyHours}h)`,
        personId,
        details: `Sobreasignación de ${Math.round(totalHours - person.maxWeeklyHours)} horas`
      });
    }
  }

  return alerts;
}

function checkScheduleConflicts(workOrders, personnel) {
  const alerts = [];
  const assignmentsByPerson = {};

  for (const wo of workOrders) {
    for (const pid of wo.assignedPersonnel) {
      if (!assignmentsByPerson[pid]) assignmentsByPerson[pid] = [];
      assignmentsByPerson[pid].push(wo);
    }
  }

  for (const [personId, orders] of Object.entries(assignmentsByPerson)) {
    const person = personnel.find(p => p.id === personId);
    if (!person) continue;

    for (let i = 0; i < orders.length; i++) {
      for (let j = i + 1; j < orders.length; j++) {
        if (hasTimeOverlap(orders[i], orders[j])) {
          alerts.push({
            type: 'conflict',
            severity: 'high',
            icon: '🔴',
            message: `${person.name}: conflicto entre IOT-${orders[i].iotNumber} e IOT-${orders[j].iotNumber}`,
            personId,
            details: `${orders[i].station} vs ${orders[j].station}`
          });
        }
      }
    }
  }

  return alerts;
}

function checkSkillMismatch(workOrders, personnel) {
  const alerts = [];

  for (const wo of workOrders) {
    for (const pid of wo.assignedPersonnel) {
      const person = personnel.find(p => p.id === pid);
      if (!person) continue;

      if (person.skills.length > 0 && wo.category && wo.category !== 'Otro' && wo.category !== 'Sin categoría') {
        const hasSkill = person.skills.some(skill =>
          wo.category.toLowerCase().includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(wo.category.toLowerCase().split(' ').slice(0, 2).join(' '))
        );
        if (!hasSkill) {
          alerts.push({
            type: 'skill_mismatch',
            severity: 'medium',
            icon: '🟡',
            message: `${person.name} no tiene habilidad para "${wo.category}"`,
            personId,
            details: `IOT-${wo.iotNumber} en ${wo.station}`
          });
        }
      }
    }
  }

  return alerts;
}

function calculateHours(startTime, endTime, startDate, endDate) {
  if (!startTime || !endTime) return 0;

  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);

  let startMinutes = sh * 60 + sm;
  let endMinutes = eh * 60 + em;

  // Handle overnight shifts
  if (endMinutes <= startMinutes) {
    endMinutes += 24 * 60;
  }

  const hoursPerDay = (endMinutes - startMinutes) / 60;

  // Calculate number of days
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return hoursPerDay * days;
  }

  return hoursPerDay;
}

function hasTimeOverlap(wo1, wo2) {
  // Check date overlap first
  const start1 = new Date(wo1.startDate);
  const end1 = new Date(wo1.endDate);
  const start2 = new Date(wo2.startDate);
  const end2 = new Date(wo2.endDate);

  if (end1 < start2 || end2 < start1) return false;

  // Check time overlap
  const [s1h, s1m] = wo1.startTime.split(':').map(Number);
  const [e1h, e1m] = wo1.endTime.split(':').map(Number);
  const [s2h, s2m] = wo2.startTime.split(':').map(Number);
  const [e2h, e2m] = wo2.endTime.split(':').map(Number);

  let start1Min = s1h * 60 + s1m;
  let end1Min = e1h * 60 + e1m;
  let start2Min = s2h * 60 + s2m;
  let end2Min = e2h * 60 + e2m;

  if (end1Min <= start1Min) end1Min += 24 * 60;
  if (end2Min <= start2Min) end2Min += 24 * 60;

  return start1Min < end2Min && start2Min < end1Min;
}
