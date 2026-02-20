import { Directive, Input } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator
} from '@angular/forms';

type PasswordStrengthError = {
  minLength: boolean;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSpecial: boolean;
};

@Directive({
  selector: '[passwordStrength][ngModel]',
  standalone: true,
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: PasswordStrengthValidatorDirective,
      multi: true
    }
  ]
})
export class PasswordStrengthValidatorDirective implements Validator {
  @Input() minLength = 8;

  validate(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value ?? '';

    if (!value) return null;

    const error: PasswordStrengthError = {
      minLength: value.length >= this.minLength,
      hasLower: /[a-z]/.test(value),
      hasUpper: /[A-Z]/.test(value),
      hasDigit: /\d/.test(value),
      hasSpecial: /[^A-Za-z0-9]/.test(value)
    };

    const isStrong =
      error.minLength &&
      error.hasLower &&
      error.hasUpper &&
      error.hasDigit &&
      error.hasSpecial;

    return isStrong ? null : { passwordStrength: error };
  }
}