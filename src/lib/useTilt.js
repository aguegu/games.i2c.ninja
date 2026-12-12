// A board's tilt for a game: an MPU-6050 or MPU-6500 (found by its
// WHO_AM_I at 0x68 or 0x69) on any bridge lib/dongle.js opens, its
// accelerometer read once a sample period and smoothed a little. Only the
// accelerometer: held about still, it reads which way is down.
import { ref, onBeforeUnmount } from 'vue';
import { Mpu6050, Mpu6500 } from 'atiic';
import { detectPlatform, openDongle, explain, hex } from './dongle.js';

const DRIVERS = [Mpu6050, Mpu6500];
const ADDRESSES = Mpu6050.addresses;
const SCL_HZ = 400000;
const REG_WHO_AM_I = 0x75;
const REG_ACCEL = 0x3b; // ACCEL_XOUT_H: x, y, z, 2 bytes each, high first
const ACCEL_BYTES = 6;
const SAMPLE_MS = 16; // atiic's sample rate, 62.5 Hz
const SMOOTH = 0.35; // of each new reading taken into the tilt
const RATE_EVERY_MS = 1000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function useTilt() {
  const platform = detectPlatform();
  const state = ref('idle'); // idle, connecting, running
  const failure = ref(null); // { title, detail, error }
  const chipName = ref(null);
  const rate = ref(0); // readings a second
  // the latest smoothed reading, in g; not reactive: a game reads it each frame
  const accel = { x: 0, y: 0, z: 1 };

  let bus = null;
  let mpu = null;
  let generation = 0;

  async function loop(gen) {
    let reads = 0, from = performance.now();
    try {
      while (gen === generation) {
        const t0 = performance.now();
        const d = await bus.writeRead(mpu.address, [REG_ACCEL], ACCEL_BYTES);
        const v = new DataView(d.buffer, d.byteOffset, d.byteLength);
        for (const [k, axis] of ['x', 'y', 'z'].entries()) {
          accel[axis] += SMOOTH * (v.getInt16(2 * k) / mpu.accelerometerSensitivity - accel[axis]);
        }
        reads++;
        const now = performance.now();
        if (now - from >= RATE_EVERY_MS) {
          rate.value = (reads * 1000) / (now - from);
          reads = 0;
          from = now;
        }
        await delay(Math.max(0, SAMPLE_MS - (performance.now() - t0)));
      }
    } catch (e) {
      if (gen !== generation) return;
      failure.value = { title: `Reading the ${chipName.value} failed`, detail: 'Was the bridge unplugged, or a wire pulled? Connect again.', error: `${e.name}: ${e.message}` };
      await disconnect();
    }
  }

  async function connect(via = 'usb') {
    failure.value = null;
    state.value = 'connecting';
    try {
      bus = await openDongle(SCL_HZ, via);
    } catch (e) {
      failure.value = { ...explain(e, platform), error: e.message };
      state.value = 'idle';
      return;
    }
    try {
      const found = (await bus.scan()).filter((a) => ADDRESSES.includes(a));
      if (!found.length) {
        failure.value = { title: 'No MPU-6050 or MPU-6500 answers', detail: 'Nothing at 0x68 or 0x69: check the four wires and that the board has power.', error: '' };
        await disconnect();
        return;
      }
      const [who] = await bus.writeRead(found[0], [REG_WHO_AM_I], 1);
      const Driver = DRIVERS.find((D) => D.chip.whoAmI === who);
      if (!Driver) throw new Error(`${hex(found[0])} reads WHO_AM_I ${hex(who)}`);
      chipName.value = Driver.chip.name;
      mpu = new Driver(bus, found[0]);
      await mpu.init('500', '4');
      generation++;
      loop(generation);
      state.value = 'running';
    } catch (e) {
      failure.value = { title: `The ${chipName.value ?? 'chip'} didn't start`, detail: '', error: `${e.name}: ${e.message}` };
      await disconnect();
    }
  }

  async function disconnect() {
    generation++;
    const b = bus;
    bus = null;
    state.value = 'idle';
    rate.value = 0;
    Object.assign(accel, { x: 0, y: 0, z: 1 });
    try {
      await mpu?.sleep();
    } catch {
      // gone already
    }
    mpu = null;
    try {
      await b?.close();
    } catch {
      // gone already
    }
  }

  onBeforeUnmount(disconnect);
  return { state, failure, chipName, rate, accel, connect, disconnect };
}
