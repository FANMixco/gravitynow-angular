import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import type { OnInit } from '@angular/core';
import { OsmMessageServiceService } from '../services/osm-message-service.service';
import { OsmLocation } from '../classes/osm-location';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AboutComponent } from '../about/about.component';
import { HelpComponent } from '../help/help.component';
import { CalculatorComponent } from '../calculator/calculator.component';
import { ComparisonComponent } from '../comparison/comparison.component';
import { SettingsComponent } from '../settings/settings.component';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  @Input() currentLocation: any;
  @Input() compact = false;
  navbarOpen = false;

  constructor(private service: OsmMessageServiceService, private modalService: NgbModal){
  }

  toggleNavbar() {
    this.navbarOpen = !this.navbarOpen;
  }
  
  openCalc() {
    const calcConst = this.modalService.open(CalculatorComponent, { centered: true, scrollable: true });
    calcConst.componentInstance.latitude = undefined;
    calcConst.componentInstance.altitude = undefined;
    calcConst.componentInstance.gResult = undefined;
  }

  openHelp() {
    this.modalService.open(HelpComponent, { centered: true, scrollable: true });
  }

  openComparison() {
    const compConst = this.modalService.open(ComparisonComponent, { centered: true, scrollable: true });
    compConst.componentInstance.weight = undefined;
    compConst.componentInstance.wResult = undefined;
  }

  openAbout() {
    this.modalService.open(AboutComponent, {centered: true, scrollable: true});
  }

  openSettings() {
    this.modalService.open(SettingsComponent, { centered: true, scrollable: true, ariaLabelledBy: 'settings-title' });
  }

  ngOnInit() {
  }
  
  public setLocation(location: any):void {
    this.currentLocation = location;
    this.setLocations();
  }

  setLocations() {
    let d : OsmLocation = JSON.parse(JSON.stringify(this.currentLocation));
    this.service.setLocations(d);
  }
}
