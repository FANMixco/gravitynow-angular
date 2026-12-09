import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { DisplaySettingsService } from '../services/display-settings.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './settings.component.html'
})
export class SettingsComponent {
  readonly settings = inject(DisplaySettingsService);
  readonly activeModal = inject(NgbActiveModal);
}
