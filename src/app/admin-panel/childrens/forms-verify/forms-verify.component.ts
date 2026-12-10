import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-forms-verify',
  imports: [FormsModule, CommonModule, HttpClientModule],
  templateUrl: './forms-verify.component.html',
  styleUrl: './forms-verify.component.css'
})
export class FormsVerifyComponent implements OnInit {
  constructor(private http: HttpClient) {}

  formsToCheck: formsToCheck[] = [];
  ngOnInit(): void {
    this.http.get<{ 'form-data': formsToCheck[] }>('http://localhost:3000/form-data').subscribe(
      (jsonData) => {
        this.formsToCheck = jsonData['form-data'];
        console.log(this.formsToCheck);
      }
    );
  }

  formDecline(form: formsToCheck) {
    const formId = form._id;

    this.http.delete(`http://localhost:3000/form-data/${formId}`).subscribe();
    location.reload();
  }

  formAccept(form: formsToCheck) {
    console.log(form.userId);
    const newCompany: Company = {
      name: form.name,
      nip: form.nip,
      regon: form.regon,
      phone: form.phone,
      adress: form.adress,
      userId: form.userId
    }
    this.http.post<Company>('http://localhost:3000/company-data/add', newCompany).subscribe();

    this.http.put<{ isCompanyOwner: boolean }>(`http://localhost:3000/user-data/${form.userId}`, { isCompanyOwner: true }).subscribe();

    const formId = form._id;
    this.http.delete(`http://localhost:3000/form-data/${formId}`).subscribe();
    location.reload();
  }
}

export interface formsToCheck {
  _id: string;
  name: string;
  nip: string;
  regon: string;
  phone: string;
  adress: string;
  userId: string;
}

export interface Company {
  name: string;
  nip: string;
  regon: string;
  phone: string;
  adress: string;
  userId: string;
}