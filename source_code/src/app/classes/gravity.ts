import type { Vector } from 'astronomy-engine';

export enum WrongValues {
  Latitude,
  Everest,
  DeadSea
}

export class Gravity {
  public readonly EVEREST = 6168;
  public readonly DEAD_SEA = -427;
  private readonly FOOT = 3.2808399;

  public async getAltitude(lat:number, lng:number) {
    const response = await fetch(`https://api.open-elevation.com/api/v1/lookup?locations=${lat},${lng}`);
    const jsonResult = await response.json(); //extract JSON from the http response

    return jsonResult;
  }

  public GetGravity(lat : number, alt: number, isMap: boolean = true, isImperial:boolean =false):number {
    if (!isMap) {
      if (lat < -90 || lat > 90) {
        return WrongValues.Latitude;
      }
  
      let tmpEverest = this.EVEREST;
      let tmpDeadSea = this.DEAD_SEA;

      if (isImperial) {
        tmpEverest = this.ChangeToFeet(tmpEverest);
        tmpDeadSea = this.ChangeToFeet(tmpDeadSea)
      }
      
      if (alt > tmpEverest) {
        return WrongValues.Everest;
      }
      else if (alt < tmpDeadSea) {
        return WrongValues.DeadSea;
      }
    }

    const g = this.baseGravity(lat, !isMap && isImperial ? this.ChangeToMetres(alt) : alt);
    return isImperial ? this.ChangeToFeet(g) : g;
  }

  public async getLocalGravity(latitude: number, longitude: number, altitudeMetres: number, utc = new Date()): Promise<number> {
    const { Body, GeoMoon, HelioVector, KM_PER_AU, MakeTime, MassProduct, Observer, ObserverVector } = await import('astronomy-engine');
    const time = MakeTime(utc);
    const observer = ObserverVector(time, new Observer(latitude, longitude, altitudeMetres), false);
    const radius = observer.Length();
    const lunar = this.tidalCorrection(observer, radius, GeoMoon(time), MassProduct(Body.Moon));
    // Reversing the Sun-to-Earth vector leaves its distance and the squared cosine unchanged.
    const solar = this.tidalCorrection(observer, radius, HelioVector(Body.Earth, time), MassProduct(Body.Sun));
    // Astronomy Engine uses AU and days. Convert the summed acceleration to m/s².
    const tides = (lunar + solar) * (KM_PER_AU * 1000) / 86400 ** 2;
    return this.baseGravity(latitude, altitudeMetres) + tides;
  }

  private baseGravity(latitude: number, altitudeMetres: number): number {
    const phi = latitude * Math.PI / 180;
    const igf = 9.780327 * (1 + 0.0053024 * Math.sin(phi) ** 2 - 0.0000058 * Math.sin(2 * phi) ** 2);
    const fac = -3.086e-6 * altitudeMetres;
    return igf + fac;
  }

  private tidalCorrection(observer: Vector, radius: number, body: Vector, gm: number): number {
    const distance = body.Length();
    const cosine = (observer.x * body.x + observer.y * body.y + observer.z * body.z) / (radius * distance);
    return (gm * radius / distance ** 3) * (1 - 3 * cosine ** 2);
  }

  public ChangeToMetres(value : number) : number {
    return value / this.FOOT;
  }

  public ChangeToFeet(value : number) : number {
    return value * this.FOOT;
  }
}
