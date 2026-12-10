import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { response } from 'express';
import { AuthService } from '../../../../http-interceptors/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-places-list',
  imports: [CommonModule],
  templateUrl: './places-list.component.html',
  styleUrl: './places-list.component.css'
})
export class PlacesListComponent implements OnInit {
  constructor(
    private http: HttpClient,
    public authService: AuthService,
  ) { }

  weekDays: string[] = ['PON.', 'WT.', 'SR.', 'CZW.', 'PT.', 'SOB.', 'NDZ.'];

  tokenData: any = {};
  places: Place[] = [];
  ngOnInit(): void {
    this.loadPlaces();
  }

  loadPlaces(): void {
    this.tokenData = this.authService.getTokenData();
    this.http.get<{ userPlaces: Place[] }>(`http://localhost:3000/place-data/user-id/${this.tokenData.userId}`).subscribe({
      next: (response) => {
        this.places = response.userPlaces;
      }
    });
  }
}

export interface Place {
  _id: string;
  userId: string;
  name: string;
  location: string;
  description: string;
  mainImages: string[];
  openHours: OpenHour[];
  portfolioImages: string[];
  services: Service[];
  socialMedia: SocialMedia[];
  workers: Worker[];
  timeGapInMinutes: string;
}

export interface OpenHour {
  schedule: Schedule[];
}

export interface Schedule {
  _id: string;
  dayOfWeek: boolean;
  startTime: string;
  endTime: string;
}

export interface Service {
  _id: string;
  name: string;
  description: string;
  price: number;
  length: string;
  imagesLinks: string[];
}

export interface SocialMedia {
  _id: string;
  name: string;
  selected: boolean;
  link: string;
}

export interface Worker {
  _id: string;
  name: string;
  schedule: Schedule[];
}

