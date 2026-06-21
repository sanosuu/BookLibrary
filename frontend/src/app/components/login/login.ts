import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/AuthService';
import { ToastService } from '../../services/ToastService';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  errorMessage = '';
  saving = false;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const { username, password } = this.form.value;

    this.authService.login(username, password).subscribe({
      next: () => {
        this.saving = false;
        this.errorMessage = '';
        this.toastService.show(`Καλώς ορίσατε, ${username}!`, 'success');
        this.loginSuccess.emit();
      },
      error: (err: any) => {
        this.saving = false;
        this.errorMessage = 'Λάθος όνομα χρήστη ή κωδικός.';
        console.error(err);
      }
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}