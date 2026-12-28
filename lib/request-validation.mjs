export function validateRequestText(value) {
  if (typeof value !== 'string' || !value.trim()) return 'Enter a client request before analysing.';
  if (value.length > 10000) return 'Requests must be 10,000 characters or fewer.';
  return null;
}
