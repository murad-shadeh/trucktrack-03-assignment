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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

// group validator: confirmPassword must equal newPassword
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('newPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return confirm && password !== confirm ? { mismatch: true } : null;
}

const FIELD_MAP: Record<string, string> = {
  NewPassword: 'newPassword',
  ConfirmPassword: 'confirmPassword',
};

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: '../auth.css',
})
export class ResetPassword {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // the token comes from the email link: /reset-password?token=...
  readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly showPassword = signal(false);
  readonly formError = signal('');
  readonly linkError = signal('');
  readonly serverErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group(
    {
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  error(field: 'newPassword' | 'confirmPassword'): string {
    const server = this.serverErrors()[field];
    if (server) return server;

    const control = this.form.controls[field];
    if (!(control.touched || this.submitted())) return '';

    if (control.hasError('required'))
      return field === 'newPassword' ? 'Password is required.' : 'Please confirm your password.';
    if (control.hasError('minlength')) return 'Password must be at least 8 characters.';
    if (field === 'confirmPassword' && this.form.hasError('mismatch'))
      return 'Passwords do not match.';
    return '';
  }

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
    this.linkError.set('');

    if (this.form.invalid) return;

    this.loading.set(true);
    this.form.disable();

    this.auth
      .resetPassword({ token: this.token, ...this.form.getRawValue() })
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.router.navigateByUrl('/login', { state: { passwordReset: true } }),
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
  }

  private handleError(err: HttpErrorResponse): void {
    if (err.status === 400 && err.error?.errors) {
      const mapped: Record<string, string> = {};
      for (const [key, messages] of Object.entries(err.error.errors as Record<string, string[]>)) {
        if (key === 'Token') this.linkError.set(messages[0]);
        else mapped[FIELD_MAP[key] ?? key] = messages[0];
      }
      this.serverErrors.set(mapped);
      return;
    }

    // used, expired or unknown token
    if (err.status === 400) {
      this.linkError.set(err.error?.detail ?? 'This reset link is invalid or has expired.');
      return;
    }

    this.formError.set(
      err.status === 0
        ? 'Cannot reach the server. Please try again.'
        : 'Something went wrong. Please try again.',
    );
  }
}
