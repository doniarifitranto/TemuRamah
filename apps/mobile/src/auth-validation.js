export function emailError(value) {
  const email = value.trim();
  if (!email) return 'Masukkan alamat email.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Masukkan alamat email yang valid.';
  return '';
}

export function passwordErrors(value, register) {
  if (!value) return ['Masukkan kata sandi.'];
  if (!register) return [];
  const errors = [];
  if (value.length < 8) errors.push('Minimal 8 karakter.');
  if (!/^[A-Z]/.test(value)) errors.push('Awali dengan huruf kapital (A–Z).');
  if (!/[^\p{L}\p{N}\s]/u.test(value)) errors.push('Sertakan satu karakter khusus, seperti ! atau @.');
  return errors;
}
