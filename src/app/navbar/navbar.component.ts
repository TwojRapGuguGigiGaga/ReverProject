import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../http-interceptors/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  constructor(public authService: AuthService) {}
  
  tokenData: any;
  ngOnInit(): void {
    this.tokenData = this.authService.getTokenData();
  }
}
