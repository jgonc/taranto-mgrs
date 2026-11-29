/* Magnetic declination from the World Magnetic Model 2025 (WMM2025), valid 2025.0 to 2030.0.
   Model and coefficients: NOAA National Centers for Environmental Information and British Geological Survey,
   World Magnetic Model 2025, https://doi.org/10.25921/aqfd-sd83 (public domain). Degree and order 12.
   Coefficients below are generated from the published set, not typed by hand; index = n(n+1)/2 + m.
   Checked against NOAA's published WMM2025 test values. Height is taken as 0 (sea level). */
(function (g) {
  'use strict';
  const N = 12, EPOCH = 2025, VALID_TO = 2030;
  const G = [0,-29351.8,-1410.8,-2556.6,2951.1,1649.3,1361,-2404.1,1243.8,453.6,895,799.5,55.7,-281.1,12.1,-233.2,368.9,187.2,-138.7,-142,20.9,64.4,63.8,76.9,-115.7,-40.9,14.9,-60.7,79.5,-77,-8.8,59.3,15.8,2.5,-11.1,14.2,23.2,10.8,-17.5,2,-21.7,16.9,15,-16.8,0.9,4.6,7.8,3,-0.2,-2.5,-13.1,2.4,8.6,-8.7,-12.9,-1.3,-6.4,0.2,2,-1,-0.6,-0.9,1.5,0.9,-2.7,-3.9,2.9,-1.5,-2.5,2.4,-0.6,-0.1,-0.6,-0.1,1.1,-1,-0.2,2.6,-2,-0.2,0.3,1.2,-1.3,0.6,0.6,0.5,-0.1,-0.4,-0.2,-1.3,-0.7];
  const H = [0,0,4545.4,0,-3133.6,-815.1,0,-56.6,237.5,-549.5,0,278.6,-133.9,212,-375.6,0,45.4,220.2,-122.9,43,106.1,0,-18.4,16.8,48.8,-59.8,10.9,72.7,0,-48.9,-14.4,-1,23.4,-7.4,-25.1,-2.3,0,7.1,-12.6,11.4,-9.7,12.7,0.7,-5.2,3.9,0,-24.8,12.2,8.3,-3.3,-5.2,7.2,-0.6,0.8,10,0,3.3,0,2.4,5.3,-9.1,0.4,-4.2,-3.8,0.9,-9.1,0,0,2.9,-0.6,0.2,0.5,-0.3,-1.2,-1.7,-2.9,-1.8,-2.3,0,-1.3,0.7,1,-1.4,0,0.6,-0.1,0.8,0.1,-1,0.1,0.2];
  const DG = [0,12,9.7,-11.6,-5.2,-8,-1.3,-4.2,0.4,-15.6,-1.6,-2.4,-6,5.6,-7,0.6,1.4,0,0.6,2.2,0.9,-0.2,-0.4,0.9,1.2,-0.9,0.3,0.9,0,-0.1,-0.1,0.5,-0.1,-0.8,-0.8,0.8,-0.1,0.2,0,0.5,-0.1,0.3,0.2,0,0.2,0,-0.1,0.1,0.3,-0.3,0,0.3,-0.1,0.1,-0.1,0.1,0,0.1,0.1,0,-0.3,0,-0.1,-0.1,0,0,0,0,0,0,0,-0.1,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0,0.1,0,0,0,-0.1,0,-0.1];
  const DH = [0,0,-21.5,0,-27.7,-12.1,0,4,-0.3,-4.1,0,-1.1,4.1,1.6,-4.4,0,-0.5,2.2,0.4,1.7,1.9,0,0.3,-1.6,-0.4,0.9,0.7,0.9,0,0.6,0.5,-0.8,0,-1,0.6,-0.2,0,-0.2,0.5,-0.4,0.4,-0.5,-0.6,0.3,0.2,0,-0.3,0.3,-0.3,0.3,0.2,-0.1,-0.2,0.4,0.1,0,0,0,-0.2,0.1,-0.1,0.1,0,-0.1,0.2,0,0,0,0.1,0,0.1,0,0,0.1,0,0,0,0,0,0,0,-0.1,0.1,0,0,0,0,0,0,0,-0.1];
  const R = Math.PI / 180, A = 6378.137, B = 6356.7523142, RE = 6371.2, E2 = 1 - (B * B) / (A * A);
  const SQ = [1];                                               // Schmidt semi-normalisation factors
  for (let n = 1; n <= N; n++) {
    SQ[n * (n + 1) / 2] = SQ[(n - 1) * n / 2] * (2 * n - 1) / n;
    for (let m = 1; m <= n; m++) SQ[n * (n + 1) / 2 + m] = SQ[n * (n + 1) / 2 + m - 1] * Math.sqrt(((n - m + 1) * (m === 1 ? 2 : 1)) / (n + m));
  }

  // Declination in degrees, east positive: the direction of magnetic north measured from true north.
  // lat, lon in WGS84 degrees; year as a decimal (e.g. 2026.9).
  function declination(lat, lon, year) {
    const dt = year - EPOCH, sl = Math.sin(lat * R), cl = Math.cos(lat * R), rc = A / Math.sqrt(1 - E2 * sl * sl);
    const xp = rc * cl, zp = rc * (1 - E2) * sl, r = Math.sqrt(xp * xp + zp * zp), phig = Math.asin(zp / r);
    const x = Math.sin(phig), z = Math.sqrt((1 - x) * (1 + x)), P = [1], dP = [0];
    for (let n = 1; n <= N; n++) for (let m = 0; m <= n; m++) {
      const i = n * (n + 1) / 2 + m;
      if (n === m) { const j = (n - 1) * n / 2 + m - 1; P[i] = z * P[j]; dP[i] = z * dP[j] + x * P[j]; }
      else if (n === 1) { P[i] = x * P[0]; dP[i] = x * dP[0] - z * P[0]; }
      else {
        const i1 = (n - 2) * (n - 1) / 2 + m, i2 = (n - 1) * n / 2 + m;
        if (m > n - 2) { P[i] = x * P[i2]; dP[i] = x * dP[i2] - z * P[i2]; }
        else { const k = ((n - 1) * (n - 1) - m * m) / ((2 * n - 1) * (2 * n - 3)); P[i] = x * P[i2] - k * P[i1]; dP[i] = x * dP[i2] - z * P[i2] - k * dP[i1]; }
      }
    }
    let bx = 0, by = 0, bz = 0, rr = (RE / r) * (RE / r);
    for (let n = 1; n <= N; n++) {
      rr *= RE / r;
      for (let m = 0; m <= n; m++) {
        const i = n * (n + 1) / 2 + m, gg = G[i] + dt * DG[i], hh = H[i] + dt * DH[i];
        const c = Math.cos(m * lon * R), s = Math.sin(m * lon * R), p = P[i] * SQ[i], dp = -dP[i] * SQ[i];
        bz -= rr * (gg * c + hh * s) * (n + 1) * p;
        by += rr * (gg * s - hh * c) * m * p;
        bx -= rr * (gg * c + hh * s) * dp;
      }
    }
    by /= Math.cos(phig);
    const psi = phig - lat * R;                                 // rotate from geocentric to geodetic north
    return Math.atan2(by, bx * Math.cos(psi) - bz * Math.sin(psi)) / R;
  }

  g.Wmm = { declination: declination, name: 'WMM2025', validTo: VALID_TO };
})(typeof window !== 'undefined' ? window : globalThis);
