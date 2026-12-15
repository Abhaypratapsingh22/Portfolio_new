export const formatMonthYear = (dateValue) => {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

export const formatPeriod = (entry) => {
  const start = formatMonthYear(entry?.startDate);
  const end = entry?.current ? 'Present' : formatMonthYear(entry?.endDate);
  return [start, end].filter(Boolean).join(' — ');
};

export const formatPercentage = (value) => {
  if (value === undefined || value === null) return '';
  const trimmed = String(value).trim();
  if (!trimmed) return '';
  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}%` : trimmed;
};

export const sortChronologically = (entries) =>
  [...entries].sort((a, b) => {
    if (Boolean(a?.current) !== Boolean(b?.current)) {
      return a?.current ? -1 : 1;
    }
    const dateA = new Date(a?.startDate || 0).getTime();
    const dateB = new Date(b?.startDate || 0).getTime();
    if (dateA !== dateB) return dateB - dateA;
    return (a?.order ?? 0) - (b?.order ?? 0);
  });
