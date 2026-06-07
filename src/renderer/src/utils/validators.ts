export const required = (value: string, campo: string): string =>
  value.trim() ? '' : `${campo} es obligatorio`

export const minLength = (value: string, min: number, campo: string): string =>
  value.trim().length >= min ? '' : `${campo} debe tener al menos ${min} caracteres`

export const maxLength = (value: string, max: number, campo: string): string =>
  value.trim().length <= max ? '' : `${campo} no debe exceder ${max} caracteres`

export const noSpecialChars = (value: string, campo: string): string =>
  /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s./-]+$/.test(value.trim())
    ? ''
    : `${campo} contiene caracteres no permitidos`

export const validate = (...validations: string[]): string =>
  validations.find((v) => v !== '') || ''
