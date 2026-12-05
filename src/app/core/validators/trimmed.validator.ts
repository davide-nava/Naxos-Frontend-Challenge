import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validates that the value, once trimmed, is not empty and has at least `min` characters.
 * Reports `required` for blank input and `minlength` otherwise, so whitespace-only values are rejected.
 */
export function trimmedMinLength(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const length = String(control.value ?? '').trim().length;
    if (length === 0) {
      return { required: true };
    }
    return length < min ? { minlength: { requiredLength: min, actualLength: length } } : null;
  };
}
