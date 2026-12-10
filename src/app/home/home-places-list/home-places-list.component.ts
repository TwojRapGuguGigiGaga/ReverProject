import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../http-interceptors/auth.service';
import { Place } from '../../account/childrens/account-places/places-list/places-list.component';

@Component({
  selector: 'app-home-places-list',
  imports: [CommonModule, HttpClientModule],
  templateUrl: './home-places-list.component.html',
  styleUrl: './home-places-list.component.css'
})
export class HomePlacesListComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private http: HttpClient,
  ) {}

  tokenData: any;
  places: Place[] = [];
  ngOnInit(): void {
    this.http.get<{ placesData: Place[] }>('http://localhost:3000/place-data/').subscribe(
      (response) => {
        console.log(response.placesData);
        this.places = response.placesData;
      }
    );

    this.tokenData = this.authService.getTokenData();
    console.log(this.tokenData);
  }
}
