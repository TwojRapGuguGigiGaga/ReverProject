import { Component, EventEmitter, inject, input, Input, OnInit, Output } from '@angular/core';
import { Place, Service } from '../../../account/childrens/account-places/places-list/places-list.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../../http-interceptors/auth.service';
import { ActivatedRoute } from '@angular/router';
import { ConstantPool } from '@angular/compiler';
import { consumerPollProducersForChange } from '@angular/core/primitives/signals';

@Component({
  selector: 'app-booking-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './booking-panel.component.html',
  styleUrl: './booking-panel.component.css'
})
export class BookingPanelComponent implements OnInit {
  route: ActivatedRoute = inject(ActivatedRoute);
  constructor(
    public authService: AuthService,
    private http: HttpClient
  ) { }

  @Output() panelVisibilityChange = new EventEmitter<boolean>();
  @Input() selectedServiceId: number | null = null;
  @Input() place: Place | null = null;
  @Input() selectedService: Service | null = null;

  inputDate: string = '';
  selectedWorker: string = 'randomWorker';
  selectedHour: string = '';
  optionsSelected: boolean = false;

  date: string = '';
  tokenData: any;
  ngOnInit(): void {
    const today = new Date();
    this.date = today.toISOString().split('T')[0];
    this.tokenData = this.authService.getTokenData();
  }

  ngOnChanges() {
    console.log(this.selectedServiceId);
    console.log(this.place);
  }

  closeWindow() {
    this.panelVisibilityChange.emit(false);
  }

  isBookPossible: boolean = false;
  possibleHours: string[] = [];
  bookingError: string = '';

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return (hours * 60) + (minutes || 0);
  }

  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  inputChange() {
    this.possibleHours = [];
    this.selectedHour = '';
    this.bookingError = '';

    if (!this.inputDate || !this.place || !this.selectedService) return;

    const duration = Number(this.selectedService.length);
    if (!duration || duration <= 0) {
      this.bookingError = 'Ta usługa nie ma poprawnego czasu trwania.';
      return;
    }

    const dateParts = this.inputDate.split('-');
    const day = dateParts[2];
    const month = String(Number(dateParts[1]));
    const year = dateParts[0];

    this.http.get<{ bookingData: any[] }>(`http://localhost:3000/booking-data/place-id/${this.place._id}`).subscribe({
      next: (response) => {
        const existingBookings = (response.bookingData || []).filter((booking: any) =>
          booking.date === this.inputDate && ['pending', 'accepted'].includes(booking.status)
        );

        const candidateWorkers = this.selectedWorker === 'randomWorker'
          ? (this.place?.workers || [])
          : (this.place?.workers || []).filter(worker => worker._id === this.selectedWorker);

        const slots = new Set<string>();

        candidateWorkers.forEach((worker: any) => {
          const schedule = (worker.schedule || []).find((item: any) =>
            item.dayOfMonth === day && item.month === month && item.year === year
          );
          if (!schedule) return;

          const start = this.timeToMinutes(schedule.startTime);
          const end = this.timeToMinutes(schedule.endTime);
          const step = Number(this.place?.timeGapInMinutes) > 0
            ? Number(this.place?.timeGapInMinutes)
            : 15;

          for (let candidate = start; candidate + duration <= end; candidate += step) {
            const candidateEnd = candidate + duration;
            const workerBookings = existingBookings.filter((booking: any) =>
              this.selectedWorker === 'randomWorker'
                ? String(booking.workerId) === String(worker._id)
                : String(booking.workerId) === String(worker._id)
            );

            const collision = workerBookings.some((booking: any) => {
              const bookingStart = this.timeToMinutes(booking.startTime);
              const bookingEnd = bookingStart + Number(booking.length);
              return candidate < bookingEnd && bookingStart < candidateEnd;
            });

            if (!collision) {
              slots.add(this.minutesToTime(candidate));
            }
          }
        });

        this.possibleHours = Array.from(slots).sort((a, b) => this.timeToMinutes(a) - this.timeToMinutes(b));
        if (!this.possibleHours.length) {
          this.bookingError = 'Brak wolnych terminów dla wybranego pracownika i daty.';
        }
      },
      error: () => {
        this.bookingError = 'Nie udało się pobrać dostępnych terminów.';
      }
    });
  }

  workerName: any;
  confirmAppt() {
    if (!this.selectedHour) {
      this.bookingError = 'Wybierz godzinę wizyty.';
      return;
    }

    if (this.selectedWorker !== 'randomWorker') {
      const worker = this.place?.workers.find((w: any) => w._id === this.selectedWorker);
      this.workerName = worker?.name;
    } else {
      this.workerName = 'random';
    }

    const bookingData = {
      userId: this.tokenData.userId,
      placeId: this.route.snapshot.params['id'],
      workerId: this.selectedWorker,
      workerName: this.workerName,
      serviceId: this.selectedServiceId,
      serviceName: this.selectedService?.name,
      startTime: this.selectedHour,
      length: this.selectedService?.length,
      date: this.inputDate
    };

    this.http.post('http://localhost:3000/booking-data', bookingData).subscribe({
      next: () => {
        this.optionsSelected = true;
        this.bookingError = '';
      },
      error: (error) => {
        this.optionsSelected = false;
        this.bookingError = error.error?.message || 'Nie udało się zarezerwować terminu.';
        this.inputChange();
      }
    });
  }

}

export interface WorkersSchedule {
  startTimeInMin: number,
  endTimeInMin: number,
}[]