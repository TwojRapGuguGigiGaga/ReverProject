import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomePlacesListComponent } from './home-places-list.component';

describe('HomePlacesListComponent', () => {
  let component: HomePlacesListComponent;
  let fixture: ComponentFixture<HomePlacesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePlacesListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomePlacesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
