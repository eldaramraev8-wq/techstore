export const validateEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const validatePhone = value => /^\+?[0-9\s()\-]{10,18}$/.test(value);
export const validatePassword = value => value.length >= 8 && /[A-Za-zА-Яа-я]/.test(value) && /\d/.test(value);
export async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: 'SHA-256' }, key, 256);
    return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
}
