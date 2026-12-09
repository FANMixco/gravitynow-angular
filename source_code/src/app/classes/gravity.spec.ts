import { Gravity } from "./gravity";

describe('Gravity', () => {
  it('should create an instance', () => {
    expect(new Gravity()).toBeTruthy();
  });

  it('uses degrees for IGF and applies FAC to the altitude in metres', () => {
    const model = new Gravity();
    expect(model.GetGravity(45, 0)).toBeCloseTo(9.806199877045801, 12);
    expect(model.GetGravity(0, model.ChangeToFeet(100), false, true))
      .toBeCloseTo(model.ChangeToFeet(9.780327 - 3.086e-6 * 100), 12);
  });

  it('adds the lunar and solar corrections at the specified longitude and UTC time', async () => {
    const model = new Gravity();
    const noon = new Date('2026-03-20T12:00:00Z');
    const evening = new Date('2026-03-20T18:00:00Z');
    // Reference results calculated from equatorial coordinates and local hour angles.
    expect(await model.getLocalGravity(0, 0, 100, noon)).toBeCloseTo(9.780016879717733, 10);
    expect(await model.getLocalGravity(0, 120, 100, noon)).toBeCloseTo(9.780019030521476, 10);
    expect(Math.abs(await model.getLocalGravity(0, 0, 100, evening) - 9.780016879717733)).toBeGreaterThan(1e-8);
  });
});
