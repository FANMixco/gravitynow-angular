import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { HelpComponent } from './help.component';
import { DisplaySettingsService } from '../services/display-settings.service';

describe('HelpComponent', () => {
  let component: HelpComponent;
  let fixture: ComponentFixture<HelpComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        HelpComponent,
        TranslateModule.forRoot()
      ],
      providers: [ NgbActiveModal ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HelpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the Change illustration that matches the active language and unit system', () => {
    const root: HTMLElement = fixture.nativeElement;
    const translate = TestBed.inject(TranslateService);
    const metric = spyOn(TestBed.inject(DisplaySettingsService), 'isMetric');
    root.querySelectorAll<HTMLElement>('[role="tab"]')[1].click();

    for (const language of ['en', 'es']) {
      translate.use(language);
      for (const unit of ['kg', 'lb']) {
        metric.and.returnValue(unit === 'kg');
        fixture.detectChanges();
        const illustration = root.querySelector('img[src*="whatIsGravity"]');
        expect(illustration?.getAttribute('src')).toBe(`./assets/img/whatIsGravity_${language}_${unit}.png`);
      }
    }
  });
});
