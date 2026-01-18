const stripDiacritics = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const normalizeSpaces = (value: string) => value.trim().replace(/\s+/g, ' ');

export const normalizeFullName = (fullName: string) =>
  stripDiacritics(normalizeSpaces(fullName)).toLowerCase();

export const nameToKey = (fullName: string) =>
  normalizeFullName(fullName).replace(/\s+/g, '-');

export const hasAtLeastTwoNames = (fullName: string) =>
  normalizeSpaces(fullName).split(' ').length >= 2;

export const matchesNameQuery = (fullName: string, query: string) => {
  if (!query.trim()) return true;
  return normalizeFullName(fullName).includes(normalizeFullName(query));
};

export const cleanText = (value: string) => normalizeSpaces(value);
