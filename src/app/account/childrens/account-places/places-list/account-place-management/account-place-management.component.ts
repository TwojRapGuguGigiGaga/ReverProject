import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Place } from '../places-list.component';
import { FormsModule } from '@angular/forms';
import { response } from 'express';

@Component({
  selector: 'app-account-place-management',
  imports: [HttpClientModule, CommonModule, FormsModule],
  templateUrl: './account-place-management.component.html',
  styleUrl: './account-place-management.component.css'
})
export class AccountPlaceManagementComponent implements OnInit {
  route: ActivatedRoute = inject(ActivatedRoute);
  placeId = 0;
  place: any;
  workersHours: workersHours[] = [];
  dbWorkersSchedule: workersSchedule[] = [];
  date: string = '';
  selectedWorkerId: string = '';
  selectedWorkerName: string = '';
  scheduleSuccess: string = '';
  scheduleError: string = '';

  bookings: Book[] = [];
  pendingBookings: Book[] = [];
  currentBookings: Book[] = [];
  // bookingsToDisplay: BookingsToDisplay[] = [];

  ngOnInit(): void {
    const today = new Date();
    this.date = today.toISOString().split('T')[0];
    console.log(this.date);

    this.http.get<{ success: boolean, place: Place }>(`http://localhost:3000/place-data/place-id/${this.placeId}`).subscribe(
      (response) => {
        if (!response.success) {
          this.router.navigate(['/']);
        } else {
          this.place = response.place;
        }
      })
  }

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.placeId = (this.route.snapshot.params['id']);
    this.http.get<{ success: boolean, place: Place }>(`http://localhost:3000/place-data/place-id/${this.placeId}`).subscribe(
      (response) => {
        if (!response.success) {
          this.router.navigate(['/']);
        } else {
          this.place = response.place;
          this.selectedWorkerId = this.place.workers?.[0]?._id || '';
          this.initializeWorkersHours();
          this.place.workers.forEach((worker: any) => {
            worker.schedule.forEach((schedule: any) => {
              this.dbWorkersSchedule.push({
                placeId: this.place._id,
                workerId: worker._id,
                dayOfMonth: schedule.dayOfMonth,
                month: schedule.month,
                year: schedule.year,
                startTime: schedule.startTime,
                endTime: schedule.endTime,
              });
            })
          })
          this.checkDbSchedule();
        }
      }
    )

    this.http.get<{ bookingData: Book[] }>(`http://localhost:3000/booking-data/place-id/${this.placeId}`).subscribe(
      (response) => {
        this.bookings = response.bookingData;

        this.updateBookings();
      }
    )
  }

  updateBookings() {
    this.pendingBookings = this.bookings.filter(book => book.status === 'pending');
    this.currentBookings = this.bookings.filter(book => book.status === 'accepted');
  }

  initializeWorkersHours() {
    if (!this.place || !this.place.workers) return;

    this.workersHours = this.place.workers.map((worker: any) => ({
      workerId: worker._id,
      startTime: '',
      endTime: ''
    }))
  }

  dateChange() {
    this.resetInputs();
    this.loadDbScheduleForSelectedDate();
  }

  private loadDbScheduleForSelectedDate() {
    this.http.get<{ success: boolean, place: Place }>(`http://localhost:3000/place-data/place-id/${this.placeId}`).subscribe({
      next: (response) => {
        if (!response.success || !response.place) return;

        this.place = response.place;
        this.selectedWorkerId = this.place.workers?.[0]?._id || '';
        this.initializeWorkersHours();

        this.dbWorkersSchedule = [];
        this.place.workers.forEach((worker: any) => {
          (worker.schedule || []).forEach((schedule: any) => {
            this.dbWorkersSchedule.push({
              placeId: this.place._id,
              workerId: worker._id,
              dayOfMonth: String(schedule.dayOfMonth),
              month: String(schedule.month),
              year: String(schedule.year),
              startTime: schedule.startTime,
              endTime: schedule.endTime,
            });
          });
        });

        this.checkDbSchedule();
      }
    });
  }

  resetInputs() {
    this.initializeWorkersHours();
  }

  scheduleDate: string = new Date().toISOString().split('T')[0];
  workersSchedule: workersSchedule[] = [];
  submitSchedule() {
    this.scheduleSuccess = '';
    this.scheduleError = '';

    if (!this.place?.workers?.length) {
      this.scheduleError = 'Najpierw dodaj pracowników do obiektu.';
      return;
    }

    const date = new Date(`${this.scheduleDate}T12:00:00`);
    this.workersSchedule = [];

    for (const [index, worker] of this.place.workers.entries()) {
      const hours = this.workersHours[index];
      if (!hours?.startTime || !hours?.endTime) {
        this.scheduleError = 'Podaj godziny pracy dla wszystkich pracowników.';
        return;
      }
      if (this.timeToMinutes(hours.endTime) <= this.timeToMinutes(hours.startTime)) {
        this.scheduleError = 'Godzina zakończenia musi być późniejsza niż rozpoczęcia.';
        return;
      }

      this.workersSchedule.push({
        placeId: this.place._id,
        workerId: worker._id,
        year: date.getFullYear().toString(),
        month: (date.getMonth() + 1).toString(),
        dayOfMonth: date.getDate().toString(),
        startTime: hours.startTime,
        endTime: hours.endTime
      });
    }

    this.http.put('http://localhost:3000/place-data/schedule', this.workersSchedule).subscribe({
      next: () => {
        this.workersSchedule.forEach(schedule => {
          const existingIndex = this.dbWorkersSchedule.findIndex(item =>
            item.placeId === schedule.placeId &&
            item.workerId === schedule.workerId &&
            item.dayOfMonth === schedule.dayOfMonth &&
            item.month === schedule.month &&
            item.year === schedule.year
          );
          if (existingIndex >= 0) this.dbWorkersSchedule[existingIndex] = schedule;
          else this.dbWorkersSchedule.push(schedule);
        });
        this.scheduleSuccess = 'Grafik został zapisany.';
        this.checkDbSchedule();
      },
      error: (error) => {
        this.scheduleError = error.error?.message || 'Nie udało się zapisać grafiku.';
      }
    });
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return (hours * 60) + (minutes || 0);
  }

  checkDbSchedule() {
    const [year, monthNumber, day] = this.scheduleDate.split('-');
    const yearText = year;
    const dayOfMonth = String(Number(day));
    const month = String(Number(monthNumber));

    this.dbWorkersSchedule.forEach((dbSchedule: any) => {
      if (
        String(dbSchedule.dayOfMonth) === dayOfMonth &&
        String(dbSchedule.month) === month &&
        String(dbSchedule.year) === yearText
      ) {
        this.workersHours.forEach((schedule: any, index: number) => {
          if (String(schedule.workerId) === String(dbSchedule.workerId)) {
            this.workersHours[index] = {
              workerId: schedule.workerId,
              startTime: dbSchedule.startTime,
              endTime: dbSchedule.endTime,
            };
          }
        });
      }
    });
  }

  upgradeBookWorker(bookId: string) {
    this.selectedWorkerName = this.place.workers.find((worker: any) => worker._id == this.selectedWorkerId).name;
    const selectedBook = this.bookings.find((book: any) => book._id == bookId);
    if (selectedBook) {
      selectedBook.workerName = this.selectedWorkerName;
      selectedBook.workerId = this.selectedWorkerId;
      const bookId = selectedBook._id;

      console.log(bookId);
      console.log(selectedBook);

      this.http.put(`http://localhost:3000/booking-data/update/${bookId}`, selectedBook).subscribe(
        (response) => {
          this.updateBookings;
        }
      )
    }
  }

  book: Book | undefined;
  cancelBook(bookId: string) {
    this.book = this.bookings.find((book: any) => book._id == bookId);
    if (this.book) {
      this.book.status = 'canceled';
      console.log(this.book);

      this.http.put(`http://localhost:3000/booking-data/update/${bookId}`, this.book).subscribe(
        (response) => {
          this.updateBookings();
        }
      );
    }
  }

  acceptBook(bookId: string) {
    this.book = this.bookings.find((book: any) => book._id == bookId);
    if (this.book) {
      this.book.status = 'accepted';
      console.log(this.book);

      this.http.put(`http://localhost:3000/booking-data/update/${bookId}`, this.book).subscribe(
        (response) => {
          this.updateBookings();
        }
      );
    }
  }


  endBook(bookId: string) {
    this.book = this.bookings.find((book: any) => book._id == bookId);
    if (this.book) {
      this.book.status = 'ended';
      console.log(this.book);

      this.http.put(`http://localhost:3000/booking-data/update/${bookId}`, this.book).subscribe(
        (response) => {
          this.updateBookings();
        }
      );
    }
  }
}

export interface workersHours {
  workerId: string;
  startTime: string;
  endTime: string;
}

export interface workersSchedule {
  placeId: string,
  workerId: string,
  dayOfMonth: string,
  month: string,
  year: string,
  startTime: string,
  endTime: string
}

export interface Book {
  _id: string,
  userId: string,
  placeId: string,
  workerId: string,
  workerName: string,
  serviceId: string,
  serviceName: string,
  startTime: string,
  length: string,
  status: string,
  date: string
}

// export interface BookingsToDisplay {
//   _id: string,
//   userName: string,
//   serviceName: string,
//   startTime: string,
//   length: string,
//   status: string,
//   date: string,
// }