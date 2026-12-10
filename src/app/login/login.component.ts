import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule, HttpClientModule, CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  constructor(private http: HttpClient) { }

  loginForm: any;
  // name: string = '';
  password: string = '';
  email: string = '';
  userFound: boolean = false;
  dbChecked: boolean = false;

  fb = inject(NonNullableFormBuilder)
  form = this.fb.group({
    email: this.fb.control('', {
      validators: [
        Validators.required,
        Validators.email
      ]
    }),
    // name: this.fb.control('', { validators: [
    //   Validators.required,
    //   Validators.minLength(4),
    // ] }),
    password: this.fb.control('', {
      validators: [
        Validators.required,
        Validators.pattern(/^(?=[^A-Z]*[A-Z])(?=[^a-z]*[a-z])(?=\D*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?]).{8,}$/)
      ]
    }),
  })


  login() {
    const newUser: any = {
      // name: this.name,
      password: this.password,
      email: this.email,
    }

    console.log(newUser);

    this.http.post<{ token: string, 'correct': boolean }>('http://localhost:3000/user-data/login', newUser)
      .subscribe(response => {
        if (response.correct == false) {
          this.dbChecked = true;
          this.userFound = false;
        } else {
          localStorage.setItem('token', response.token);
          window.location.href = "/";
        }
      });
  }
}