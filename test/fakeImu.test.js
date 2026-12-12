// the fake bridge answers atiic's MPU-6050 driver as a real one does: found
// by scan and WHO_AM_I, set up, its accelerometer about 1 g whatever the tilt
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Mpu6050 } from 'atiic';
import { FakeImu } from '../src/lib/fakeImu.js';

test('atiic finds, sets up and reads the fake MPU-6050', async () => {
  const bus = new FakeImu();
  const [addr] = await bus.scan();
  assert.ok(Mpu6050.addresses.includes(addr));
  const [who] = await bus.writeRead(addr, [0x75], 1);
  assert.equal(who, Mpu6050.chip.whoAmI);
  const mpu = new Mpu6050(bus, addr);
  await mpu.init('500', '4');
  const { accelerometers: { x, y, z } } = await mpu.measure();
  assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 0.01, `|a| ${Math.hypot(x, y, z)}`);
  assert.ok(z > 0.9, 'face up');
});
