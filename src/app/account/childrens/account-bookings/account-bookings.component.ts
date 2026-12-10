import { Component, OnInit } from '@angular/core';
import { Book } from '../account-places/places-list/account-place-management/account-place-management.component';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../../http-interceptors/auth.service';
import { response } from 'express';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-account-bookings',
  imports: [HttpClientModule, CommonModule],
  templateUrl: './account-bookings.component.html',
  styleUrl: './account-bookings.component.css'
})
export class AccountBookingsComponent implements OnInit {
  constructor (
    private http: HttpClient,
    public authService: AuthService
  ) {}

  tokenData: any;
  bookingData: Book[] = [];
  ngOnInit(): void {
    this.tokenData = this.authService.getTokenData();
    this.http.get<{ 'bookingData': Book[] }>(`http://localhost:3000/booking-data/user-id/${this.tokenData.userId}`).subscribe(
      (response) => {
        this.bookingData = response.bookingData;
        this.sortBookings();
      }
    )
  }

  pendingBookings: Book[] = [];
  canceledBookings: Book[] = [];
  endedBookings: Book[] = [];
  acceptedBookings: Book[] = [];
  sortBookings() {
    console.log(this.bookingData);
    this.pendingBookings = this.bookingData.filter(book => book.status === 'pending');
    this.canceledBookings = this.bookingData.filter(book => book.status === 'canceled');
    this.endedBookings = this.bookingData.filter(book => book.status === 'ended');
    this.acceptedBookings = this.bookingData.filter(book => book.status === 'accepted');
  }

}
