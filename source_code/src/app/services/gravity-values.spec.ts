import { TestBed } from '@angular/core/testing';
import { GravityValues } from './gravity-values';

describe('GravityValues', () => {
  let service: GravityValues;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GravityValues);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
