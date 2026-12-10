import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormsModule, FormBuilder, FormGroup, Validators, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { json } from 'express';
import { AuthService } from '../../../http-interceptors/auth.service';
import { PlacesListComponent } from './places-list/places-list.component';

@Component({
  selector: 'app-account-places',
  imports: [CommonModule, FormsModule, HttpClientModule, PlacesListComponent, ReactiveFormsModule],
  templateUrl: './account-places.component.html',
  styleUrl: './account-places.component.css'
})
export class AccountPlacesComponent implements OnInit {
  @ViewChild(PlacesListComponent) placesList?: PlacesListComponent;

  showAddForm: boolean = false;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  placeForm: any;
  weekDays: string[] = ['PON.', 'WT.', 'SR.', 'CZW.', 'PT.', 'SOB.', 'NDZ.'];
  socialMedia: [string, boolean, string][] = [
    ['instagram', false, ''],
    ['facebook', false, ''],
    ['strona', false, '']
  ];

  constructor(
    private http: HttpClient,
    public authService: AuthService,
  ) { }

  openHours: OpenHours[] = [];
  tokenData: any;
  ngOnInit(): void {
    this.openHours = [{
      schedule: this.weekDays.map(() => ({
        dayOfWeek: false,
        startTime: '08:00',
        endTime: '16:00'
      }))
    }];
    this.tokenData = this.authService.getTokenData();
  }

  placeName: string = '';
  location: string = '';
  description: string = '';
  companyName: string = '';

  currentFileMain: File | null = null;
  currentFilePortfolio: File | null = null;

  filesMain: File[] = [];
  filesPortfolio: File[] = [];

  previewImagesMain: string[] = [];
  previewImagesPortfolio: string[] = [];


  currentFileService: File[][] = [[]];
  filesService: File[][] = [[]];
  previewImagesService: string[][] = [[]];

  onFileChangeService(index: number, event: any) {
    const files = event.target.files as FileList;
    if (files.length > 0) {
      this.currentFileService[index] = [files[0]];
    }
  }

  addService(index: number) {
    if (!this.filesService[index]) {
      this.filesService[index] = [];
    }
    if (!this.previewImagesService[index]) {
      this.previewImagesService[index] = [];
    }

    if (this.currentFileService[index] && this.currentFileService[index].length > 0) {
      this.filesService[index].push(this.currentFileService[index][0]);
      this.previewImagesService[index].push(
        URL.createObjectURL(this.currentFileService[index][0])
      );
      this.currentFileService[index] = [];
    }
  }


  delPrevImgService(index: number, photoIndex: number) {
    if (
      this.previewImagesService[index] &&
      photoIndex >= 0 &&
      photoIndex < this.previewImagesService[index].length
    ) {
      this.previewImagesService[index].splice(photoIndex, 1);

      if (this.filesService[index]) {
        this.filesService[index].splice(photoIndex, 1);
      }
    }
  }

  onFileChangeMain(event: any) {
    const files = event.target.files as FileList;
    if (files.length > 0) {
      this.currentFileMain = files[0];
    }
  }

  addMain() {
    if (this.currentFileMain) {
      this.filesMain.push(this.currentFileMain);
      this.previewImagesMain.push(URL.createObjectURL(this.currentFileMain));
      this.currentFileMain = null;
    }
  }

  delPrevImgMain(index: number) {
    if (index >= 0 && index < this.previewImagesMain.length) {
      this.previewImagesMain.splice(index, 1);
      this.filesMain.splice(index, 1);
    }
  }

  onFileChangePortfolio(event: any) {
    const files = event.target.files as FileList;
    if (files.length > 0) {
      this.currentFilePortfolio = files[0];
    }
  }

  addPortfolio() {
    if (this.currentFilePortfolio) {
      this.filesPortfolio.push(this.currentFilePortfolio);
      this.previewImagesPortfolio.push(URL.createObjectURL(this.currentFilePortfolio));
      this.currentFilePortfolio = null;
    }
  }

  delPrevImgPortfolio(index: number) {
    if (index >= 0 && index < this.previewImagesPortfolio.length) {
      this.previewImagesPortfolio.splice(index, 1);
      this.filesPortfolio.splice(index, 1);
    }
  }

  workers: Worker[] = [];
  addWorker() {
    this.workers.push({
      name: '',
    });
  }
  delWorker(index: number) {
    this.workers.splice(index, 1);
  }

  socialLink: string = '';
  socials: string[] = [];
  addSocial() {
    this.socials.push(this.socialLink);
  }
  delSocial(index: number) {
    this.socials.splice(index, 1);
  }

  services: Service[] = [];
  serviceAdd() {
    this.services.push({
      name: '',
      description: '',
      length: 0,
      price: 0
    });
  }
  serviceDel(index: number) {
    this.services.splice(index, 1);
  }

  place: Place | any = {};
  objectId: String = '';
  servicesIds: String[] = [];

  upload() {
    this.successMessage = '';
    this.errorMessage = '';

    const validWorkers = this.workers.filter(worker => worker.name.trim()).map(worker => ({ name: worker.name.trim() }));
    const validServices = this.services
      .filter(service => service.name.trim())
      .map(service => ({
        name: service.name.trim(),
        description: service.description.trim(),
        price: Number(service.price),
        length: Number(service.length)
      }));

    if (!this.placeName.trim()) {
      this.errorMessage = 'Podaj nazwę obiektu.';
      return;
    }
    if (!this.location.trim()) {
      this.errorMessage = 'Podaj lokalizację obiektu.';
      return;
    }
    if (!validWorkers.length) {
      this.errorMessage = 'Dodaj co najmniej jednego pracownika i wpisz jego nazwę.';
      return;
    }
    if (!validServices.length) {
      this.errorMessage = 'Dodaj co najmniej jedną usługę.';
      return;
    }
    if (!this.filesMain.length) {
      this.errorMessage = 'Dodaj co najmniej jedno zdjęcie główne obiektu.';
      return;
    }

    this.isSubmitting = true;
    this.place.name = this.placeName.trim();
    this.place.location = this.location.trim();
    this.place.description = this.description.trim();
    this.place.mainImages = this.filesMain;
    this.place.workers = validWorkers;
    this.place.openHours = this.openHours;
    this.place.services = validServices;
    this.place.socialMedia = this.socialMedia.map(social => ({
      name: social[0],
      selected: social[1],
      link: social[2]
    }));
    this.place.portfolioImages = this.filesPortfolio;

    const formData = new FormData();
    formData.append('name', this.place.name);
    formData.append('location', this.place.location);
    formData.append('description', this.place.description);
    this.place.mainImages.forEach((file: File) => formData.append('mainImages', file));
    formData.append('workers', JSON.stringify(this.place.workers));
    formData.append('openHours', JSON.stringify(this.place.openHours));
    formData.append('services', JSON.stringify(this.place.services));
    formData.append('socialMedia', JSON.stringify(this.place.socialMedia));
    this.place.portfolioImages.forEach((file: File) => formData.append('portfolioImages', file));
    formData.append('userId', this.tokenData.userId);

    this.http.post('http://localhost:3000/place-data', formData).subscribe({
      next: (response: any) => {
        this.objectId = response.placeId;
        this.servicesIds = response.servicesIds || [];

        this.filesService.forEach((files: File[], index: number) => {
          if (!files.length || !this.servicesIds[index]) return;
          const serviceImagesData = new FormData();
          files.forEach((file: File) => serviceImagesData.append('serviceImages', file));
          this.http.put(`http://localhost:3000/place-data/serviceImages/${this.objectId}/${this.servicesIds[index]}`, serviceImagesData).subscribe();
        });

        this.successMessage = 'Obiekt został dodany pomyślnie.';
        this.showAddForm = false;
        this.isSubmitting = false;
        this.resetPlaceForm();
        this.placesList?.loadPlaces();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error?.message || 'Nie udało się dodać obiektu.';
      }
    });
  }

  resetPlaceForm() {
    this.placeName = '';
    this.location = '';
    this.description = '';
    this.workers = [];
    this.services = [];
    this.filesMain = [];
    this.filesPortfolio = [];
    this.filesService = [[]];
    this.previewImagesMain = [];
    this.previewImagesPortfolio = [];
    this.previewImagesService = [[]];
  }
}

export interface Service {
  name: string;
  description: string;
  price: number;
  length: number;
};

export interface Worker {
  name: string;
};

export interface OpenHours {
  schedule: {
    dayOfWeek: boolean;
    startTime: string;
    endTime: string;
  }[];
}

export interface Place {
  name: string;
  location: string;
  description: string;
  mainImages: File[];
  workers: {
    name: string;
    schedule: {
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    };
  }[];
  // openHours: {
  //   dayOfWeek: number;
  //   startTime: string;
  //   endTime: string;
  // };
  // services: {
  //   name: string;
  //   description: string;
  //   price: number;
  //   serviceImages: File[];
  // }[];
  // socialMedia: {
  //   name: string;
  //   selected: boolean;
  //   link: string;
  // };
  // portfolioImages: File[];
}
