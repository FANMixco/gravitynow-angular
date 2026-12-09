import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import type { OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { WrongValues, Gravity } from '../classes/gravity';
import { ReactiveFormsModule, UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './calculator.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./calculator.component.css']
})
export class CalculatorComponent implements OnInit {

  messageStyle: string = "text-primary";
  gResult: string = "";
  decimalNumbers: string = "5";
  calcForm!: UntypedFormGroup;
  gUnits: any[] = [];
  private calculationId = 0;

  async calcGravity(latitude: number, altitude: number, selectedGUnits: number, longitude: number | null = null) {
    const calculationId = ++this.calculationId;
    this.messageStyle ="text-danger";
    const model = new Gravity();
    const imperial = selectedGUnits === 1;

    if (longitude !== null && (!Number.isFinite(longitude) || Math.abs(longitude) > 180)) {
      this.gResult = this.translateService.instant('ErrorLon');
      return;
    }

    let gravity = model.GetGravity(latitude, altitude, false, imperial);
    switch (gravity) {
      case WrongValues.Latitude:
        this.gResult = this.translateService.instant('ErrorLat');
        break;
      case WrongValues.Everest:
        this.gResult = `${this.translateService.instant('ErrorEverest')}: ${imperial ? model.ChangeToFeet(model.EVEREST).toFixed(0) + ' ft' : model.EVEREST + ' m'}`;
        break;
      case WrongValues.DeadSea:
        this.gResult = `${this.translateService.instant('ErrorDeadSea')}: ${imperial ? model.ChangeToFeet(model.DEAD_SEA).toFixed(0) + ' ft' : model.DEAD_SEA + ' m'}`;
        break;
      default:
        if (longitude !== null) {
          this.gResult = '';
          try {
            const corrected = await model.getLocalGravity(latitude, longitude, imperial ? model.ChangeToMetres(altitude) : altitude);
            gravity = imperial ? model.ChangeToFeet(corrected) : corrected;
          } catch {
            if (calculationId === this.calculationId) this.gResult = this.translateService.instant('TideError');
            return;
          }
        }
        if (calculationId !== this.calculationId) return;
        this.gResult = parseFloat(gravity.toFixed(Number(this.decimalNumbers))) + (imperial ? ' ft/s²' : ' m/s²');
        this.messageStyle = 'text-primary';
    }
  }

  constructor(private formBuilder: UntypedFormBuilder, public activeModal: NgbActiveModal, private translateService: TranslateService) { }

  onChanges(): void {
    this.calcForm.valueChanges.subscribe(val => {
      this.decimalNumbers = val.rangeDec;
      if (val.latitude === '' || val.latitude === null || val.altitude === '' || val.altitude === null) {
        this.calculationId++;
        this.gResult = "";
      }
      else {
        const longitude = val.longitude === '' || val.longitude === null ? null : Number(val.longitude);
        void this.calcGravity(Number(val.latitude), Number(val.altitude), Number(val.gUnits), longitude);
      }
    });
  }

  ngOnInit() {
    this.calcForm = this.formBuilder.group({
      latitude: '',
      longitude: '',
      altitude: '',
      gUnits: 0,
      rangeDec: 5
    });

    this.calcForm.controls['gUnits'].setValue(0, {onlySelf: true});

    this.onChanges();

    this.gUnits = 
    [
      {
        value:0,
        name:"m/s²",
        selected:"selected"
      },
      {
        value:1,
        name:"ft/s²",
        selected:""
      }
    ];
  }
}
