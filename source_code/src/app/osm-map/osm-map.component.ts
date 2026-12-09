import { ChangeDetectorRef, Component, ChangeDetectionStrategy } from '@angular/core';
import type { AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subscription } from 'rxjs';

import { Gravity } from '../classes/gravity';
import { OsmLocation } from '../classes/osm-location';
import { OsmMessageServiceService } from '../services/osm-message-service.service';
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

  gravityResult: string = "G";
  defaultUnits: string = "m/s²";
  altitudeUnits = 'm';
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
    private changeDetectorRef: ChangeDetectorRef
  ) { }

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
    let isMetric = true;
    this.status = false;
    this.gravityResult = 'G';
    this.defaultUnits = "m/s²";
    this.altitudeUnits = 'm';
    this.selectedLocation = null;
    this.newLoc = null;

    if (params['isApp']) {
      this.status = params['isApp'] == "true" ? true : false;
    }

    if (params['isMetric']) {
      isMetric = params['isMetric'] == "true" ? true : false;
      if (!isMetric) {
        this.defaultUnits = 'ft/s²';
        this.altitudeUnits = 'ft';
      }
    }

    if (params['newLoc']) {
      const parsedLocation = params['newLoc'].split(',').map(Number);
      this.newLoc = this.isValidLatLng(parsedLocation) ? parsedLocation : null;
    }

    localStorage.setItem('isMetric', `${isMetric}`);
    localStorage.setItem('defaultUnits', this.defaultUnits);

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
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });

    tileLayer.on('loading', () => {
      this.setMapLoading(true);
    });

    tileLayer.on('load', () => {
      this.setMapLoading(false);
    });

    tileLayer.addTo(OsmMapComponent.map);

    L.control.locate().addTo(OsmMapComponent.map);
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
      void this.selectLocation([position.lat, position.lng]);
    });

    OsmMapComponent.map.addLayer(marker);

    OsmMapComponent.map.on('click', (e: any) => this.setNewMarker([e.latlng.lat, e.latlng.lng], this.translateService.store.translations[`${this.translateService.defaultLang}`]));
    OsmMapComponent.map.on('locationfound', (e: any) => this.setNewMarker([e.latlng.lat, e.latlng.lng], this.translateService.store.translations[`${this.translateService.defaultLang}`]));

    if (this.newLoc || !this.status) {
      void this.selectLocation(curLocation, this.newLoc !== null);
    }
    this.subscribeToLocationSearch();
    this.resizeMap();
  }

  private subscribeToLocationSearch() {
    this.osmLocationSubscription?.unsubscribe();
    this.osmLocationSubscription = this.service.osmLocationSubject$.subscribe((value: OsmLocation) => {
      const selectedLocation = [Number(value.lat), Number(value.lon)];

      if (this.isValidLatLng(selectedLocation) && OsmMapComponent.map) {
        this.setNewMarker(selectedLocation, this.translateService.store.translations[`${this.translateService.defaultLang}`]);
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

  private async setNewMarker(loc: number[], translations: any) {
    const map = OsmMapComponent.map;
    const reading = await this.selectLocation(loc, !this.status);
    if (!reading || map !== OsmMapComponent.map) return;

    const { latitude, longitude, elevation, gravity } = reading;
    const markerIcon = new L.DivIcon({
      className: 'my-div-icon',
      html: `<img style="height:32px;width:23.5px" class="my-div-image" src="assets/img/Map_pin_icon.svg"/>
                <span class="my-div-span">${gravity.toFixed(4)}${this.defaultUnits}</span>`
    });
    L.marker(loc, { icon: markerIcon })
      .bindTooltip(`${translations?.Latitude ?? 'lat'}: ${latitude.toFixed(2)}°, ${translations?.Longitude ?? 'lng'}: ${longitude.toFixed(2)}°, ${translations?.Altitude ?? 'alt'}: ${elevation}m`)
      .addTo(map);
  }

  private async selectLocation([latitude, longitude]: number[], updateGravity = true) {
    const selection = { latitude, longitude, altitude: null };
    this.selectedLocation = selection;
    if (updateGravity) this.gravityResult = 'G';
    this.changeDetectorRef.markForCheck();

    const gravityModel = new Gravity();
    const isImperial = this.altitudeUnits === 'ft';
    try {
      const response = await gravityModel.getAltitude(latitude, longitude);
      const elevation = response?.results?.[0]?.elevation;
      if (typeof elevation !== 'number' || !Number.isFinite(elevation)) return;

      const gravity = gravityModel.GetGravity(latitude, elevation, true, isImperial);
      if (this.selectedLocation === selection) {
        this.selectedLocation = { ...selection, altitude: isImperial ? gravityModel.ChangeToFeet(elevation) : elevation };
        if (updateGravity) this.gravityResult = gravity.toFixed(2);
        this.changeDetectorRef.markForCheck();
      }
      return { latitude, longitude, elevation, gravity };
    } catch {
      // Keep the coordinates visible if elevation is unavailable.
      return;
    }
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
