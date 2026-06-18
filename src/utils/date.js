export function toDateTimeLocalValue(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDateTime(value) {
  if (!value) return '时间待定';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDate(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function isSameDate(value, dateValue) {
  if (!value || !dateValue) return true;

  const source = new Date(value);
  if (Number.isNaN(source.getTime())) return false;

  const pad = (item) => String(item).padStart(2, '0');
  const localDate = [
    source.getFullYear(),
    pad(source.getMonth() + 1),
    pad(source.getDate()),
  ].join('-');

  return localDate === dateValue;
}

export function isWithinDateRange(value, startDate, endDate) {
  if (!value) return true;
  if (!startDate && !endDate) return true;

  const source = new Date(value);
  if (Number.isNaN(source.getTime())) return false;
  source.setHours(0, 0, 0, 0);

  if (startDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    if (source < start) return false;
  }

  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    if (source > end) return false;
  }

  return true;
}

export function getDateRangePreset(preset) {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const endDate = formatDateInput(now);

  let startDate = '';
  const start = new Date();

  switch (preset) {
    case '7days':
      start.setDate(start.getDate() - 7);
      startDate = formatDateInput(start);
      break;
    case '30days':
      start.setDate(start.getDate() - 30);
      startDate = formatDateInput(start);
      break;
    case '90days':
      start.setDate(start.getDate() - 90);
      startDate = formatDateInput(start);
      break;
    default:
      startDate = '';
  }

  return { startDate, endDate: preset ? endDate : '' };
}

function formatDateInput(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
}
