import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgbActiveModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DisplaySettingsService } from '../services/display-settings.service';

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [
    NgbModule,
    TranslateModule
  ],
  templateUrl: './help.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./help.component.css']
})
export class HelpComponent {

  constructor(
    public activeModal: NgbActiveModal,
    private translateService: TranslateService,
    private displaySettings: DisplaySettingsService
  ) { }

  get gravityIllustration(): string {
    const language = this.translateService.currentLang === 'es' ? 'es' : 'en';
    const unit = this.displaySettings.isMetric() ? 'kg' : 'lb';
    return `./assets/img/whatIsGravity_${language}_${unit}.png`;
  }

}
