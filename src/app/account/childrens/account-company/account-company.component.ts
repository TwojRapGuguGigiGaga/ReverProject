import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../http-interceptors/auth.service';

@Component({
  selector: 'app-account-company',
  imports: [FormsModule, CommonModule, HttpClientModule],
  templateUrl: './account-company.component.html',
  styleUrl: './account-company.component.css'
})
export class AccountCompanyComponent implements OnInit {
  constructor(
    private http: HttpClient,
    public authService: AuthService
  ) {}

  company: any;
  tokenData: any;
  ngOnInit(): void {
    this.tokenData = this.authService.getTokenData();

    this.http.get<{ hasCompany: boolean; userCompany: Company }>(
      `http://localhost:3000/company-data/${this.tokenData.userId}`
    ).subscribe(response => {
      if (response.hasCompany) {
        this.company = response.userCompany;
      }
      console.log(this.company);
    });
  }
}

export interface Company {
  name: string;
  nip: string;
  regon: string;
  phone: string;
  adress: string;
  userId: string;
}