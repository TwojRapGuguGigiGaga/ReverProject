import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-register',
  imports: [FormsModule, CommonModule, HttpClientModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  constructor(private http: HttpClient){}

  email: string = '';
  name: string = '';
  password: string = '';

  emailTaken: boolean = false;
  
  fb = inject(NonNullableFormBuilder);
  form = this.fb.group({
    email: this.fb.control('', { validators: [
      Validators.required,
      Validators.email
    ] }),
    name: this.fb.control('', { validators: [
      Validators.required,
      Validators.minLength(4),
    ] }),
    password: this.fb.control('', { validators: [
      Validators.required,
      Validators.pattern(/^(?=[^A-Z]*[A-Z])(?=[^a-z]*[a-z])(?=\D*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?]).{8,}$/)
    ] }),
  })

  register() {
    const newUser: userData = {
      email: this.email,
      name: this.name,
      password: this.password
    }

    this.http.post<{ 'userCreated': boolean }>('http://localhost:3000/user-data/sign-up', newUser).subscribe(
      (response) => {
        if (response.userCreated) {
          console.log("userCreated");
          window.location.href = "/login";
        } else {
          this.emailTaken = true;
        }
      }
    );
  }
}

export interface userData {
  email: string;
  name: string;
  password: string;
}