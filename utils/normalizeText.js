export const normalizeText = (s = "") =>
    s.replace(/[\u064B-\u0652\u0640]/g, "")  // diacritics and tatweel
     .replace(/[أإآ]/g, "ا")
     .replace(/ى/g, "ي")
     .replace(/ة/g, "ه");