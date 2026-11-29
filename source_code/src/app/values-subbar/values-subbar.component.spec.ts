import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ValuesSubbarComponent } from './values-subbar.component';

describe('ValuesSubbarComponent', () => {
  let component: ValuesSubbarComponent;
  let fixture: ComponentFixture<ValuesSubbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValuesSubbarComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ValuesSubbarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
