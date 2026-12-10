import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Place } from '../../account/childrens/account-places/places-list/places-list.component';
import { BookingPanelComponent } from './booking-panel/booking-panel.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home-place',
  imports: [CommonModule, HttpClientModule, BookingPanelComponent, FormsModule],
  templateUrl: './home-place.component.html',
  styleUrl: './home-place.component.css'
})
export class HomePlaceComponent {
  route: ActivatedRoute = inject(ActivatedRoute);
  placeId = 0;
  place: any;
  isBookingWindowVisibile: boolean = false;
  selectedServiceId: number | null = null;
  selectedService: any;
  weekDays: string[] = ['PON.', 'WT.', 'SR.', 'CZW.', 'PT.', 'SOB.', 'NDZ.'];

  toggleBookingPanel(event: boolean) {
    this.isBookingWindowVisibile = event;
  }

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.placeId = (this.route.snapshot.params['id']);
    this.http.get<{ success: boolean, place: Place }>(`http://localhost:3000/place-data/place-id/${this.placeId}`).subscribe(
      (response) => {
        if(!response.success) {
          this.router.navigate(['/']);
        } else {
          this.place = response.place;
          console.log(this.place);
        }
      }
    )
  }

  makeBooking(serviceId: number) {
    this.isBookingWindowVisibile = true;
    this.selectedServiceId = serviceId;
    this.selectedService = this.place.services.find((service: any) => service._id == this.selectedServiceId);
  }
}