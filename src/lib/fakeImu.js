// A bridge that isn't there, with an MPU-6050 at 0x68 on it, gently tilted
// round and round: ?fake, for trying a game without hardware (never on the
// live sites: lib/dongle.js). It answers as atiic's bus does: scan, write,
// writeRead, close; the accelerometer at the range the driver set.
const ADDRESS = 0x68;
const WHO_AM_I = 0x68;
const REG_SMPLRT_DIV = 0x19, REG_ACCEL = 0x3b, REG_WHO_AM_I = 0x75;
const ACCEL_CONFIG_AT = 3; // ACCEL_CONFIG's place in the write from SMPLRT_DIV
const ACCEL_LSB_2G = 16384;
const ROUND_TRIP_MS = 1;
const TILT_G = 0.25, PERIOD_S = 8; // a circle of tilt, this far, this slow

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class FakeImu {
  constructor() {
    this.afs = 0;
    this.t0 = performance.now();
  }

  async scan() {
    await delay(ROUND_TRIP_MS);
    return [ADDRESS];
  }

  async write(addr, bytes) {
    await delay(ROUND_TRIP_MS);
    if (bytes[0] === REG_SMPLRT_DIV && bytes.length > ACCEL_CONFIG_AT + 1) this.afs = (bytes[ACCEL_CONFIG_AT + 1] >> 3) & 3;
  }

  async writeRead(addr, [reg], n) {
    await delay(ROUND_TRIP_MS);
    const out = new Uint8Array(n);
    if (reg === REG_WHO_AM_I) {
      out[0] = WHO_AM_I;
      return out;
    }
    if (reg === REG_ACCEL) {
      const a = (2 * Math.PI * (performance.now() - this.t0)) / 1000 / PERIOD_S;
      const x = TILT_G * Math.sin(a), y = TILT_G * Math.cos(a), z = Math.sqrt(1 - x * x - y * y);
      const v = new DataView(out.buffer);
      const lsb = ACCEL_LSB_2G >> this.afs;
      [x, y, z].forEach((g, k) => { if (2 * k + 1 < n) v.setInt16(2 * k, Math.round(g * lsb)); });
    }
    return out;
  }

  async close() {}
}
