import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../http-interceptors/auth.service';
import { HomePlacesListComponent } from './home-places-list/home-places-list.component';

@Component({
  selector: 'app-home',
  imports: [FormsModule, CommonModule, HomePlacesListComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  constructor(public authService: AuthService) {}

  tokenData: any;
  ngOnInit(): void {
    this.tokenData = this.authService.getTokenData();
  }
}
