import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../http-interceptors/auth.service';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { json } from 'express';

@Component({
  selector: 'app-account-form',
  imports: [CommonModule, FormsModule, HttpClientModule, ReactiveFormsModule],
  templateUrl: './account-form.component.html',
  styleUrl: './account-form.component.css'
})
export class AccountFormComponent implements OnInit {
  constructor(
    public authService: AuthService,
    private http: HttpClient
  ) {}

  name: string = '';
  nip: string = '';
  regon: string = '';
  phone: string = '';
  adress: string = '';

  fb = inject(NonNullableFormBuilder);
  form = this.fb.group({
    name: this.fb.control('', { validators: [ Validators.required ] }),
    nip: this.fb.control('', { validators: [ Validators.required, Validators.pattern(/^[0-9]+$/) ] }),
    regon: this.fb.control('', { validators: [ Validators.required, Validators.pattern(/^[0-9]+$/) ] }),
    phone: this.fb.control('', { validators: [ Validators.required, Validators.pattern(/^[0-9]+$/) ] }),
    adress: this.fb.control('', { validators: [ Validators.required ] }),
  })
  
  tokenData: any;
  isFormSended: any;
  hasCompany: boolean = false;
  ngOnInit(): void {
    this.tokenData = this.authService.getTokenData();

    this.http.get<any>(`http://localhost:3000/form-data/${this.tokenData.userId}`).subscribe(
      (jsonData) => {
        this.isFormSended = jsonData.isFormSended;
      }
    );

    this.hasCompany = this.tokenData.isCompanyOwner;
  }

  sendForm() {
    const newForm: formData = {
      name: this.name,
      nip: this.nip,
      regon: this.regon,
      phone: this.phone,
      adress: this.adress,
      userId: this.tokenData.userId
    };

    this.http.post<formData>('http://localhost:3000/form-data/add', newForm).subscribe();
    window.location.href = "/account";
  }
}

export interface formData {
  name: string;
  nip: string;
  regon: string;
  phone: string;
  adress: string;
  userId: string;
}
