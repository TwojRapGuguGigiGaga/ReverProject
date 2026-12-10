import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountPlacesComponent } from './account-places.component';

describe('AccountPlacesComponent', () => {
  let component: AccountPlacesComponent;
  let fixture: ComponentFixture<AccountPlacesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountPlacesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountPlacesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
