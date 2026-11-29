import { Component, inject } from '@angular/core';
import { GravityValuesService } from '../services/gravity-values';

@Component({
  standalone: false,
  selector: 'app-values-subbar',
  styleUrl: './values-subbar.component.css',
  templateUrl: './values-subbar.component.html',
})
export class ValuesSubbarComponent {

  private gravityService = inject(GravityValuesService);

  values$ = this.gravityService.values$;
}