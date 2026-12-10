import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormsVerifyComponent } from './forms-verify.component';

describe('FormsVerifyComponent', () => {
  let component: FormsVerifyComponent;
  let fixture: ComponentFixture<FormsVerifyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsVerifyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormsVerifyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
