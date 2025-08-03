export const isEmail = (str='') => /\S+@\S+\.\S+/.test(str);
export const hasMinLen = (str='', n=3) => str.trim().length >= n;
export const isPositiveInt = (n) => Number.isInteger(n) && n > 0;
export const isPositiveNum = (n) => !isNaN(n) && Number(n) >= 0;
