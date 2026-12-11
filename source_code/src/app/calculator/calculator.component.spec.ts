import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { CalculatorComponent } from './calculator.component';

describe('CalculatorComponent', () => {
  let component: CalculatorComponent;
  let fixture: ComponentFixture<CalculatorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        CalculatorComponent,
        TranslateModule.forRoot()
      ],
      providers: [NgbActiveModal]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the active language for input prompts and unit choices', () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', {
      EnterLatitude: 'Introduce la latitud',
      EnterAltitude: 'Introduce la altitud',
      EnterLongitude: 'Introduce la longitud',
      Metric: 'Métricas',
      Imperial: 'Imperiales'
    });
    translate.use('es');
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(Array.from(root.querySelectorAll<HTMLInputElement>('input[type=number]'), input => input.placeholder))
      .toEqual(['Introduce la latitud', 'Introduce la altitud', 'Introduce la longitud']);
    expect(Array.from(root.querySelectorAll('option'), option => option.textContent?.trim()))
      .toEqual(['Métricas (m/s²)', 'Imperiales (ft/s²)']);
  });
});
