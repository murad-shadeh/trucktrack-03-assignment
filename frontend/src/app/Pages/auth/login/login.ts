import { Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: '../auth.css',
})
export class Login implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly showPassword = signal(false);
  readonly formError = signal('');
  readonly successMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    if (!this.isBrowser) return;

    // Register and Reset password send the user here with a message in the navigation state
    const state = history.state as {
      registered?: boolean;
      passwordReset?: boolean;
      email?: string;
    };
    if (state?.registered) this.successMessage.set('Account created. Please log in.');
    if (state?.passwordReset)
      this.successMessage.set('Password changed. Log in with your new password.');
    if (state?.email) this.form.controls.email.setValue(state.email);
  }

  error(field: 'email' | 'password'): string {
    const control = this.form.controls[field];
    if (!(control.touched || this.submitted())) return '';

    if (control.hasError('required'))
      return field === 'email' ? 'Email is required.' : 'Password is required.';
    if (control.hasError('email')) return 'Enter a valid email, like name@company.com.';
    return '';
  }

  clearMessages(): void {
    this.formError.set('');
  }

  submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    this.formError.set('');
    this.successMessage.set('');

    if (this.form.invalid) return;

    this.loading.set(true);
    this.form.disable();

    this.auth
      .login(this.form.getRawValue())
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          // temporary password -> change it first; drivers go to their trips; staff to the dashboard
          const target = res.mustChangePassword
            ? '/change-password'
            : res.role === 'Driver'
              ? '/my-trips'
              : '/admin';
          this.router.navigateByUrl(target);
        },
        error: (err: HttpErrorResponse) => {
          // the same message for a wrong email and a wrong password
          this.formError.set(
            err.status === 401
              ? 'Invalid email or password.'
              : err.status === 0
                ? 'Cannot reach the server. Please try again.'
                : 'Something went wrong. Please try again.',
          );
        },
      });
  }
}
