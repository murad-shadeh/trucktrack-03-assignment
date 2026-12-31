import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: '../auth.css',
})
export class ForgotPassword {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly sent = signal(false);
  readonly formError = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  error(): string {
    const control = this.form.controls.email;
    if (!(control.touched || this.submitted())) return '';
    if (control.hasError('required')) return 'Email is required.';
    if (control.hasError('email')) return 'Enter a valid email, like name@company.com.';
    return '';
  }

  submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    this.formError.set('');

    if (this.form.invalid) return;

    this.loading.set(true);
    this.form.disable();

    this.auth
      .forgotPassword(this.form.getRawValue().email)
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        // the API answers the same way for any email so we always show the same message
        next: () => this.sent.set(true),
        error: (err: HttpErrorResponse) =>
          this.formError.set(
            //status === 0 means the request never got an HTTP response, so there's no status code
            err.status === 0
              ? 'Cannot reach the server. Please try again.'
              : 'Something went wrong. Please try again.',
          ),
      });
  }
}
