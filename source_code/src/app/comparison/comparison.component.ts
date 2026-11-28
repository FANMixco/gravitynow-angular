import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import type { OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CelestialObjects } from '../classes/celestial-objects';
import { Gravity } from '../classes/gravity';
import { ReactiveFormsModule, UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-comparison',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './comparison.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./comparison.component.css']
})
export class ComparisonComponent implements OnInit {

  wUnits: any[] = [];
  gUnits: any[] = [];
  celestialObjects: any[] = [];

  comparisonForm!: UntypedFormGroup;

  translations: any;
  wResult: string = "";
  messageComparisonStyle: string = "text-primary";
  gResult: string = "";
  messageGComparisonStyle: string = "text-primary";
  celestialImgFirst: string = "./assets/img/earth.png";
  celestialImgSecond: string = "./assets/img/earth.png";
  celestialStrFirstGravity: string = "9.798 m/s²";
  celestialStrSecondGravity: string = "9.798 m/s²";

  constructor(private formBuilder: UntypedFormBuilder, public activeModal: NgbActiveModal, private translateService: TranslateService) { }

  calcWeight(weight: number, selectedValueCO1: number, selectedValueCO2: number, selectedWUnits: number){
    if (weight == undefined) {
      this.wResult = "";
      return;
    }

    let data = new CelestialObjects();
    let newWeight = 0;
    let gravity1 = data.getGravity(selectedValueCO1);
    let gravity2 = data.getGravity(selectedValueCO2);

    let difference = gravity2 / gravity1;

    if (selectedValueCO1 != 3) {
      var temp = gravity1 / data.getGravity(3);

      newWeight = weight * temp;
      newWeight *= difference;
    }
    else {
      newWeight = weight * difference;
    }
    this.setWeight(weight, parseFloat(newWeight.toFixed(1)), selectedValueCO2, selectedWUnits);
  }

  setWeight(initialWeight:number, newWeight:number, selectedValueCO2:number, selectedWUnits:number){
    if (newWeight < initialWeight) {
      this.messageComparisonStyle = "text-success";
      // @ts-ignore
      this.wResult = `You are going to be lighter in ${this.celestialObjects[selectedValueCO2].name} check it out! ${newWeight} ${this.wUnits[selectedWUnits].name}`;
    }
    else if (newWeight > initialWeight) {
      this.messageComparisonStyle = "text-danger";
      // @ts-ignore
      this.wResult = `Your weight in ${this.celestialObjects[selectedValueCO2].name} is greater check it out! ${newWeight} ${this.wUnits[selectedWUnits].name}`;
    }
    else if (newWeight == initialWeight) {
      this.messageComparisonStyle = "text-primary";
      this.wResult = "Same weight";
    }
    else {
      this.messageComparisonStyle = "text-primary";
      this.wResult = "";
    }
  }

  compareGravity(selectedValueCO1:number, selectedValueCO2:number){
    if (selectedValueCO1 == selectedValueCO2) {
      this.gResult = "";
      return;
    }

    let data = new CelestialObjects();

    let gPercentage = data.percentageGravity(selectedValueCO1, selectedValueCO2);

    let extra:string = "";

    if (selectedValueCO1 == 3 || selectedValueCO1 == 4 || selectedValueCO1 == 0) {
        extra = "the ";
    }

    switch (data.comparedGravity(selectedValueCO1, selectedValueCO2)) {
        case 0:
            this.messageGComparisonStyle = "text-success";
            // @ts-ignore
            this.gResult = `The gravity in ${extra}${this.celestialObjects[selectedValueCO1].name} is bigger in: ${gPercentage.toFixed(0)}%`;
            break;
        case 1:
            this.messageGComparisonStyle = "text-danger";
            // @ts-ignore
            this.gResult = `The gravity in ${extra}${this.celestialObjects[selectedValueCO1].name} is smaller in: ${gPercentage.toFixed(0)}%`;
            break;
    }
  }

  onChanges(): void {
    this.comparisonForm.valueChanges.subscribe(val => {
      // @ts-ignore
      this.celestialImgFirst=`./assets/img/${this.celestialObjects[val.selectedValueCO1].name.toLowerCase()}.png`;

      // @ts-ignore
      this.celestialImgSecond=`./assets/img/${this.celestialObjects[val.selectedValueCO2].name.toLowerCase()}.png`;

      if (val.selectedGUnits == 0) {
        // @ts-ignore
        this.celestialStrFirstGravity = `${this.celestialObjects[val.selectedValueCO1].gravity} m/s²`;
        // @ts-ignore
        this.celestialStrSecondGravity = `${this.celestialObjects[val.selectedValueCO2].gravity} m/s²`;
      }
      else {
        let g = new Gravity();
        // @ts-ignore
        this.celestialStrFirstGravity = `${g.ChangeToFeet(this.celestialObjects[val.selectedValueCO1].gravity).toFixed()} ft/s²`;
        // @ts-ignore
        this.celestialStrSecondGravity = `${g.ChangeToFeet(this.celestialObjects[val.selectedValueCO2].gravity).toFixed(3)} ft/s²`;
      }

      this.compareGravity(parseInt(val.selectedValueCO1), parseInt(val.selectedValueCO2));

      if (val.weight == '') {
        this.wResult = "";
      }
      else {
        this.calcWeight(parseFloat(val.weight), parseInt(val.selectedValueCO1), parseInt(val.selectedValueCO2), parseInt(val.selectedWUnits));
      }
    });
  }

  ngOnInit() {
    this.celestialObjects = new CelestialObjects().getCelestialObjects();
    this.translations=this.translateService.store.translations[`${this.translateService.defaultLang}`];

    this.comparisonForm = this.formBuilder.group({
      weight: '',
      selectedWUnits: 0,
      selectedGUnits: 0,
      selectedValueCO1: 3,
      selectedValueCO2: 3
    });

    this.comparisonForm.controls['selectedWUnits'].setValue(0, {onlySelf: true});
    this.comparisonForm.controls['selectedGUnits'].setValue(0, {onlySelf: true});
    this.comparisonForm.controls['selectedValueCO1'].setValue(3, {onlySelf: true});
    this.comparisonForm.controls['selectedValueCO2'].setValue(3, {onlySelf: true});

    this.onChanges();

    this.wUnits =
    [
      {
        value:0,
        name:"kg",
        selected:"selected"
      },
      {
        value:1,
        name:"lb",
        selected:""
      }
    ];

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
