import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountPlaceManagementComponent } from './account-place-management.component';

describe('AccountPlaceManagementComponent', () => {
  let component: AccountPlaceManagementComponent;
  let fixture: ComponentFixture<AccountPlaceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountPlaceManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountPlaceManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
