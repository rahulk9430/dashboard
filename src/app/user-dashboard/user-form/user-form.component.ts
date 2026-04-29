import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { User, UserRole } from '../../models/user.model';

/**
 * UserFormComponent — standalone, lazy-loaded modal form.
 *
 * It is NOT declared in any NgModule.  The dashboard imports it
 * dynamically via `import('./user-form/user-form.component')` and
 * creates it programmatically with ViewContainerRef.createComponent().
 */
@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class UserFormComponent {
  @Output() userSubmitted = new EventEmitter<User>();

  @Output() cancelled = new EventEmitter<void>();

  readonly roles: UserRole[] = ['Admin', 'Editor', 'Viewer'];

  form = new FormGroup({
    name: new FormControl('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60),
    ]),
    email: new FormControl('', [Validators.required, Validators.email]),
    role: new FormControl('', [Validators.required]),
  });

  get nameCtrl() {
    return this.form.get('name')!;
  }
  get emailCtrl() {
    return this.form.get('email')!;
  }
  get roleCtrl() {
    return this.form.get('role')!;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const user: User = {
      name: this.form.value.name!.trim(),
      email: this.form.value.email!.trim(),
      role: this.form.value.role as UserRole,
    };

    this.userSubmitted.emit(user);
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
