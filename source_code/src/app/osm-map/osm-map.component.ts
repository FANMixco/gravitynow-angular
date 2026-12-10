import { ChangeDetectorRef, Component, ChangeDetectionStrategy } from '@angular/core';
import type { AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subscription } from 'rxjs';

import { Gravity } from '../classes/gravity';
import { OsmLocation } from '../classes/osm-location';
import { OsmMessageServiceService } from '../services/osm-message-service.service';
import { DisplaySettingsService } from '../services/display-settings.service';
import { TranslateService } from '@ngx-translate/core';

declare let L: any;

@Component({
  selector: 'app-osm-map',
  standalone: false,
  templateUrl: './osm-map.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./osm-map.component.css']
})
export class OsmMapComponent implements OnInit, AfterViewInit, OnDestroy {

  static map: any;

  private readonly gravityModel = new Gravity();
  private gravityMetres: number | null = null;
  selectedLocation: { latitude: number; longitude: number; altitude: number | null } | null = null;
  mapHeight: number = 0;
  footerHeight: number = 0;
  imgMarginTop: number = 0;
  imgMarginLeft: number = 0;
  currentLocation!: Observable<OsmLocation>;
  osmLocationSubject$ = this.service.osmLocationSubject$;
  status: boolean = false;
  newLoc: number[] | null = null;
  isMapLoading: boolean = true;

  private queryParamsSubscription?: Subscription;
  private osmLocationSubscription?: Subscription;
  private layoutObserver?: ResizeObserver;

  constructor(
    private service: OsmMessageServiceService,
    private translateService: TranslateService,
    private route: ActivatedRoute,
    private changeDetectorRef: ChangeDetectorRef,
    private displaySettings: DisplaySettingsService
  ) { }

  get gravityResult(): string {
    if (this.gravityMetres === null) return 'G';
    const gravity = this.displaySettings.isMetric() ? this.gravityMetres : this.gravityModel.ChangeToFeet(this.gravityMetres);
    return gravity.toFixed(2);
  }

  get gravityUnits(): string {
    return this.displaySettings.isMetric() ? 'm/s²' : 'ft/s²';
  }

  get altitudeUnits(): string {
    return this.displaySettings.isMetric() ? 'm' : 'ft';
  }

  get displayAltitude(): number | null {
    const altitude = this.selectedLocation?.altitude ?? null;
    return altitude === null || this.displaySettings.isMetric() ? altitude : this.gravityModel.ChangeToFeet(altitude);
  }

  ngAfterViewInit() {
    this.layoutObserver = new ResizeObserver(() => {
      this.resizeMap();
      this.changeDetectorRef.markForCheck();
    });
    this.layoutObserver.observe(document.body);
    for (const id of ['titleBar', 'footer']) {
      const element = document.getElementById(id);
      if (element) this.layoutObserver.observe(element);
    }
    setTimeout(() => {
      this.queryParamsSubscription = this.route.queryParams.subscribe(params => this.initializeMap(params));
    });
  }

  private initializeMap(params: any) {
    let isDraggable = true;
    this.status = false;
    this.gravityMetres = null;
    this.selectedLocation = null;
    this.newLoc = null;

    if (params['isApp']) {
      this.status = params['isApp'] == "true" ? true : false;
    }

    if (params['isMetric'] === 'true' || params['isMetric'] === 'false') {
      this.displaySettings.setMetric(params['isMetric'] === 'true');
    }

    if (params['newLoc']) {
      const parsedLocation = params['newLoc'].split(',').map(Number);
      this.newLoc = this.isValidLatLng(parsedLocation) ? parsedLocation : null;
    }

    let curLocation: number[];

    if (this.newLoc) {
      curLocation = [this.newLoc[0], this.newLoc[1]];
      isDraggable = false;
    }
    else {
      // El Salvador
      curLocation = [13.905190, -89.500206];
    }

    this.resizeMap();

    if (OsmMapComponent.map) {
      OsmMapComponent.map.remove();
    }

    OsmMapComponent.map = L.map('map').setView(curLocation, 4);

    this.isMapLoading = true;

    const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> <span class="osm-attribution-contributors">contributors</span>'
    });

    tileLayer.on('loading', () => {
      this.setMapLoading(true);
    });

    tileLayer.on('load', () => {
      this.setMapLoading(false);
    });

    tileLayer.addTo(OsmMapComponent.map);

    L.control.locate({ drawMarker: false, showCompass: false }).addTo(OsmMapComponent.map);
    OsmMapComponent.map.attributionControl.setPrefix(false);

    const markerIcon = L.icon({
      iconUrl: 'assets/img/Map_pin_icon_green.svg',
      iconSize: [94 / 3, 128 / 3],
    });

    const marker = new L.marker(curLocation, {
      icon: markerIcon,
      draggable: isDraggable
    });

    marker.on('dragend', () => {
      const position = marker.getLatLng();
      marker.bindPopup(position).update();
      void this.updateGreenMarkerReading([position.lat, position.lng]);
    });

    OsmMapComponent.map.addLayer(marker);

    OsmMapComponent.map.on('click', (e: any) => this.addGravityPin([e.latlng.lat, e.latlng.lng]));
    OsmMapComponent.map.on('locationfound', ({ latlng }: { latlng: { lat: number; lng: number } }) => {
      marker.setLatLng(latlng);
      void this.updateGreenMarkerReading([latlng.lat, latlng.lng]);
    });

    void this.updateGreenMarkerReading(curLocation);
    this.subscribeToLocationSearch();
    this.resizeMap();
  }

  private subscribeToLocationSearch() {
    this.osmLocationSubscription?.unsubscribe();
    this.osmLocationSubscription = this.service.osmLocationSubject$.subscribe((value: OsmLocation) => {
      const selectedLocation = [Number(value.lat), Number(value.lon)];

      if (this.isValidLatLng(selectedLocation) && OsmMapComponent.map) {
        void this.addGravityPin(selectedLocation);
        OsmMapComponent.map.setView(selectedLocation, 4);
      }
    });
  }

  private setMapLoading(isLoading: boolean) {
    this.isMapLoading = isLoading;
    this.changeDetectorRef.detectChanges();
  }

  resizeMap() {
    const footer = document.getElementById("footer");
    const mapElement = document.getElementById("map");
    const viewportHeight = document.body.clientHeight;
    const mapTop = mapElement?.getBoundingClientRect().top || 0;
    const mapHeight = Math.max(0, viewportHeight - mapTop);

    this.footerHeight = this.status ? 0 : (footer?.clientHeight || 0);
    this.imgMarginTop = mapHeight - 89;
    this.imgMarginLeft = (document.body.clientWidth / 2) - 89;
    this.mapHeight = mapHeight;

    if (mapElement) {
      mapElement.style.height = `${mapHeight}px`;
    }

    requestAnimationFrame(() => {
      OsmMapComponent.map?.invalidateSize(true);
      setTimeout(() => OsmMapComponent.map?.invalidateSize(true), 100);
    });
  }

  private isValidLatLng(loc: number[]) {
    return loc.length === 2 &&
      Number.isFinite(loc[0]) &&
      Number.isFinite(loc[1]) &&
      loc[0] >= -90 &&
      loc[0] <= 90 &&
      loc[1] >= -180 &&
      loc[1] <= 180;
  }

  private async addGravityPin([latitude, longitude]: number[]) {
    const map = OsmMapComponent.map;
    const elevation = await this.getElevation(latitude, longitude);
    if (elevation === undefined || map !== OsmMapComponent.map) return;

    const gravity = await this.gravityModel.getLocalGravity(latitude, longitude, elevation).catch(() => undefined);
    if (gravity === undefined || map !== OsmMapComponent.map) return;

    const markerIcon = new L.DivIcon({
      className: 'gravity-pin',
      iconSize: [24, 32],
      iconAnchor: [12, 32],
      tooltipAnchor: [12, -16],
      html: `<img src="assets/img/Map_pin_icon.svg" width="24" height="32" alt="">
             <span class="gravity-pin-value" data-pin-units="metric">${gravity.toFixed(4)} m/s²</span>
             <span class="gravity-pin-value" data-pin-units="imperial">${this.gravityModel.ChangeToFeet(gravity).toFixed(4)} ft/s²</span>`
    });
    L.marker([latitude, longitude], { icon: markerIcon })
      .bindTooltip(() => {
        const altitude = this.displaySettings.isMetric() ? elevation : this.gravityModel.ChangeToFeet(elevation);
        const labels = this.translateService.instant(['Latitude', 'Longitude', 'Altitude']);
        return `${labels.Latitude}: ${latitude.toFixed(2)}°, ${labels.Longitude}: ${longitude.toFixed(2)}°, ${labels.Altitude}: ${altitude.toFixed(0)} ${this.altitudeUnits}`;
      })
      .addTo(map);
  }

  private async updateGreenMarkerReading([latitude, longitude]: number[]) {
    const selection = { latitude, longitude, altitude: null as number | null };
    this.selectedLocation = selection;
    this.gravityMetres = null;
    this.changeDetectorRef.markForCheck();

    const elevation = await this.getElevation(latitude, longitude);
    if (elevation === undefined || this.selectedLocation !== selection) return;

    selection.altitude = elevation;
    this.changeDetectorRef.markForCheck();
    const gravity = await this.gravityModel.getLocalGravity(latitude, longitude, elevation).catch(() => undefined);
    if (gravity !== undefined && this.selectedLocation === selection) {
      this.gravityMetres = gravity;
      this.changeDetectorRef.markForCheck();
    }
  }

  private async getElevation(latitude: number, longitude: number): Promise<number | undefined> {
    const response = await this.gravityModel.getAltitude(latitude, longitude).catch(() => undefined);
    const elevation = response?.results?.[0]?.elevation;
    return typeof elevation === 'number' && Number.isFinite(elevation) ? elevation : undefined;
  }

  ngOnInit() { }

  ngOnDestroy() {
    this.selectedLocation = null;
    this.layoutObserver?.disconnect();
    this.queryParamsSubscription?.unsubscribe();
    this.osmLocationSubscription?.unsubscribe();
    OsmMapComponent.map?.remove();
    OsmMapComponent.map = undefined;
  }
}
