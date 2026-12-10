import { Component, OnInit } from '@angular/core';
import { AuthService } from '../http-interceptors/auth.service';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-account',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css'
})
export class AccountComponent implements OnInit {
  constructor(public authService: AuthService) {}
  
  tokenData: any;
  ngOnInit(): void {
    this.tokenData = this.authService.getTokenData();
  }
}
