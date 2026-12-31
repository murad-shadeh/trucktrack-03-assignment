import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

// group validator so confirmPassword must equal password
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return confirm && password !== confirm ? { mismatch: true } : null;
}

// the API sends field names note that in PascalCase (FullName) the form uses camelCase (fullName)
const FIELD_MAP: Record<string, string> = {
  FullName: 'fullName',
  Email: 'email',
  PhoneNumber: 'phoneNumber',
  Password: 'password',
  ConfirmPassword: 'confirmPassword',
};

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: '../auth.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly showPassword = signal(false);
  readonly formError = signal('');
  // errors sent back by the API, shown under the matching field
  readonly serverErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.maxLength(150)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
      phoneNumber: ['', [Validators.required, Validators.maxLength(30)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  // returns the message to show under a field, or '' when it is fine
  error(field: string): string {
    const server = this.serverErrors()[field];
    if (server) return server;

    const control = this.form.get(field);
    if (!control || !(control.touched || this.submitted())) return '';

    if (control.hasError('required')) {
      const labels: Record<string, string> = {
        fullName: 'Full name is required.',
        email: 'Email is required.',
        phoneNumber: 'Phone number is required.',
        password: 'Password is required.',
        confirmPassword: 'Please confirm your password.',
      };
      return labels[field];
    }
    if (control.hasError('email')) return 'Enter a valid email, like name@company.com.';
    if (control.hasError('minlength')) return 'Password must be at least 8 characters.';
    if (control.hasError('maxlength')) return 'This value is too long.';
    if (field === 'confirmPassword' && this.form.hasError('mismatch'))
      return 'Passwords do not match.';
    return '';
  }

  // typing in a field clears the API error for it
  clearServerError(field: string): void {
    if (this.serverErrors()[field]) {
      const next = { ...this.serverErrors() };
      delete next[field];
      this.serverErrors.set(next);
    }
    this.formError.set('');
  }

  submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    this.formError.set('');

    if (this.form.invalid) return;

    this.loading.set(true);
    this.form.disable();

    this.auth
      .register(this.form.getRawValue())
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          // the login page reads this state to show the success message and fill in the email
          this.router.navigateByUrl('/login', {
            state: { registered: true, email: res.email },
          });
        },
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
  }

  private handleError(err: HttpErrorResponse): void {
    if (err.status === 409) {
      this.serverErrors.set({ email: err.error?.detail ?? 'This email is already registered.' });
      return;
    }

    if (err.status === 400 && err.error?.errors) {
      const mapped: Record<string, string> = {};
      for (const [key, messages] of Object.entries(err.error.errors as Record<string, string[]>)) {
        mapped[FIELD_MAP[key] ?? key] = messages[0];
      }
      this.serverErrors.set(mapped);
      return;
    }
    // status === 0 means the request never got an HTTP response at all
    this.formError.set(
      err.status === 0
        ? 'Cannot reach the server. Please try again.'
        : 'Something went wrong. Please try again.',
    );
  }
}
