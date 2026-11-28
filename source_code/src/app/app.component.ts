import { Component, ChangeDetectionStrategy } from '@angular/core';

import { ToastService } from './services/toast.service';
import { LocalStorage } from './classes/local-storage';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'GNow';
  localStorage: LocalStorage = new LocalStorage();
  status: boolean = true;

  constructor(public toastService: ToastService, private route: ActivatedRoute) {
    this.getFirstRun();

    this.route.queryParams.subscribe(params => {
      this.status = params['isApp'] == "true" ? false : true;
    });
  }

  getFirstRun() {
    if (!this.localStorage.getLocalStorageValue("isFirstRun")) {
      this.showStandard();
      this.localStorage.setLocalStorage("isFirstRun", new Date());
    }
  }

  showStandard() {
    this.toastService.show('Drag and drop the green marker to update the gravity or click on the map to get the gravity on that place.', {
      classname: 'bg-success text-light',
      delay: 5000,
      autohide: true,
      headertext: 'Notification'
    });
  }
}
