import { AfterViewInit, Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { PasswordStrengthValidatorDirective } from "./password-validator";
import { merge } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, PasswordStrengthValidatorDirective],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App implements AfterViewInit {
  model = {
    name: '',
    email: '',
    password: ''
  };

  private readonly destroyRef = inject(DestroyRef);
  @ViewChild('emailCtrl', { read: NgModel }) emailCtrl!: NgModel;
  @ViewChild('passwordCtrl', { read: NgModel }) passwordCtrl!: NgModel;

  ngAfterViewInit(): void {
    const emailChanges$ = this.emailCtrl.valueChanges ?? null;
    const passwordChanges$ = this.passwordCtrl.valueChanges ?? null;

    if (emailChanges$ && passwordChanges$) {
      merge(emailChanges$, passwordChanges$)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.validatePasswordNotEmail());
    }
  }

  private validatePasswordNotEmail(): void {
    const email = this.emailCtrl.value;
    const password = this.passwordCtrl.value;
    console.log(email, password);

    const control = this.passwordCtrl?.control;
    if (!control) return;

    const errors = { ...(control.errors ?? {}) };

    const shouldSet =
      email.length > 0 &&
      password.length > 0 &&
      password === email;

    if (shouldSet) {
      errors['passwordEqualsEmail'] = true;
      control.setErrors(errors);
      return;
    }

    if ('passwordEqualsEmail' in errors) {
      delete errors['passwordEqualsEmail'];
      control.setErrors(Object.keys(errors).length ? errors : null);
    }
  }

  onSubmit(form: NgForm) {
    if (form.invalid) return;

    console.log('Form submitted:', { ...this.model });
    form.resetForm();
  }
}