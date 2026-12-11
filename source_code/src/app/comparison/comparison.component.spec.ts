import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { ComparisonComponent } from './comparison.component';

describe('ComparisonComponent', () => {
  let component: ComparisonComponent;
  let fixture: ComponentFixture<ComparisonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        ComparisonComponent,
        TranslateModule.forRoot()
      ],
      providers: [NgbActiveModal]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComparisonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('localizes the weight prompt, celestial objects and comparison results', () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', {
      EnterWeight: 'Introduce tu peso', Earth: 'Tierra', Moon: 'Luna',
      GravBigger: '{{body}} tiene mayor gravedad ({{percent}}%).',
      LightWeight: '{{body}}: pesarías menos ({{weight}} {{unit}}).'
    });
    translate.use('es');
    component.comparisonForm.patchValue({ weight: 100, selectedValueCO2: 4 });
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector<HTMLInputElement>('#txtWeight')?.placeholder).toBe('Introduce tu peso');
    expect(root.querySelector('#cmbFirstCelestialObject option:checked')?.textContent?.trim()).toBe('Tierra');
    expect(root.querySelector('#cmbSecondCelestialObject option:checked')?.textContent?.trim()).toBe('Luna');
    expect(root.textContent).toContain('Tierra tiene mayor gravedad');
    expect(root.textContent).toContain('Luna: pesarías menos (16.5 kg).');
    expect(root.querySelectorAll('label.form-label').length).toBe(5);
  });
});
