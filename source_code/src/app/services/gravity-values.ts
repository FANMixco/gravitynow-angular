import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface GravityValues {
  latitude: number;
  longitude: number;
  altitude: number;
}

@Injectable({
  providedIn: 'root'
})
export class GravityValuesService {

  private valuesSubject = new BehaviorSubject<GravityValues | null>(null);

  values$ = this.valuesSubject.asObservable();

  updateValues(latitude: number, longitude: number, altitude: number) {
    this.valuesSubject.next({
      latitude,
      longitude,
      altitude
    });
  }
}