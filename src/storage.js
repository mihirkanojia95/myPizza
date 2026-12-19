export function read(key) {
  try {
    return JSON.parse(localStorage.getItem('ember1:' + key)) || [];
  } catch {
    return [];
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('ember1:' + key, JSON.stringify(value));
  } catch {
    console.warn('Local storage unavailable');
  }
}
