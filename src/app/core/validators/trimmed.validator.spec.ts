import { FormControl } from '@angular/forms';
import { trimmedMinLength } from './trimmed.validator';

describe('trimmedMinLength', () => {
  const validate = (value: string | null) => trimmedMinLength(3)(new FormControl(value));

  it('rejects empty, null and whitespace-only values as required', () => {
    expect(validate('')).toEqual({ required: true });
    expect(validate(null)).toEqual({ required: true });
    expect(validate('    ')).toEqual({ required: true });
  });

  it('rejects values shorter than the minimum after trimming', () => {
    expect(validate('  ab  ')).toEqual({ minlength: { requiredLength: 3, actualLength: 2 } });
  });

  it('accepts values reaching the minimum after trimming', () => {
    expect(validate(' abc ')).toBeNull();
  });
});
