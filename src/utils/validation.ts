const PLATE_OLD = /^[A-Za-z]{3}\d{4}$/; // ABC1234
const PLATE_NEW = /^[A-Za-z]{4}\d{3}$/; // ABCD123

export const isValidPlate = (plate: string) => {
  const cleaned = plate.trim().toUpperCase();
  if (!cleaned) return true; // vazio é permitido, validação opcional
  return PLATE_OLD.test(cleaned) || PLATE_NEW.test(cleaned);
};

export const isValidPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return true; // vazio é permitido
  return digits.length === 10 || digits.length === 11;
};
