import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const H = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("heating one kilogram of water by sixty degrees takes 250.8 kJ", () => {
  close(H.heatEnergyOf("water", 1, 60), 250800, 1e-6, "water 20 to 80");
  close(H.heatEnergy(2, 900, 10), 18000, 1e-9, "two kilograms of aluminium by ten degrees");
  close(H.heatEnergyOf("copper", 0.5, -20), -3850, 1e-9, "cooling gives back the energy");
});

test("the specific heat table is the course sheet, and unknown materials are refused", () => {
  close(H.specificHeat("Water"), 4180, 0, "case does not matter");
  close(H.specificHeat(" aluminium "), 900, 0, "spaces do not matter");
  assert.throws(() => H.specificHeat("gold"), /مش موجودة/);
});

test("mixing equal masses of water at 80 and 20 gives 50", () => {
  close(H.mixtureTemp(1, 4180, 80, 1, 4180, 20), 50, 1e-12, "equal masses of the same liquid");
  close(H.mixtureTemp(1, 4180, 100, 3, 4180, 0), 25, 1e-12, "three times the cold water quarters it");
  const t = H.mixtureTemp(0.2, 900, 100, 0.5, 4180, 20);
  assert.ok(t > 20 && t < 100, "the mixture lands between the two starting temperatures");
  close(H.mixtureTemp(0.2, 900, 100, 0.5, 4180, 20), (0.2 * 900 * 100 + 0.5 * 4180 * 20) / (0.2 * 900 + 0.5 * 4180), 1e-12, "the energy balance itself");
});

test("the lab value of a specific heat comes out of V I t / (m dT)", () => {
  close(H.specificHeatFromLab(12, 2, 300, 0.5, 10), 1440, 1e-9, "12 V, 2 A, 300 s, half a kilo, ten degrees");
  close(H.specificHeatFromLab(12, 2, 300, 1, 60), 120, 1e-9, "the same heater on a bigger rise");
  assert.throws(() => H.specificHeatFromLab(12, 2, 300, 1, 0), /مش صفر/);
});

test("latent heat is Q = m L both ways", () => {
  close(H.latentEnergy(0.5, H.LATENT.iceMelt), 167000, 1e-6, "half a kilo of ice");
  close(H.massFromLatent(167000, H.LATENT.iceMelt), 0.5, 1e-12, "and back to the mass");
  close(H.latentEnergy(2, H.LATENT.waterBoil), 4520000, 1e-6, "two kilos of water to steam");
});

test("ice below zero, melted and then warmed, adds up the three stages", () => {
  const r = H.iceToWaterEnergy(1, -10, 20);
  close(r.warmingIce, 21000, 1e-9, "warming the ice to zero");
  close(r.melting, 334000, 1e-9, "melting it");
  close(r.warmingWater, 83600, 1e-9, "warming the melt water");
  close(r.total, 438600, 1e-9, "the three together");
  assert.throws(() => H.iceToWaterEnergy(1, 10, 20), /تحت الصفر/);
  assert.throws(() => H.iceToWaterEnergy(1, -10, -20), /أكبر من البداية/);
});

test("electrical power and energy", () => {
  close(H.electricalPower(230, 2), 460, 1e-12, "watts");
  close(H.electricalEnergy(12, 2, 300), 7200, 1e-9, "joules in five minutes");
  assert.throws(() => H.electricalPower(0, 2), /أكبر من صفر/);
});

test("the heater efficiency is the useful heat over the electrical energy", () => {
  close(H.heaterEfficiency(6000, 7200), 6000 / 7200, 1e-12, "the ratio");
  assert.throws(() => H.heaterEfficiency(0, 7200), /أكبر من صفر/);
});

test("the percentage error of a lab value against the accepted one", () => {
  close(H.relativeError(1440, 4180), (1440 - 4180) / 4180 * 100, 1e-12, "a measured c below the accepted value is a negative error");
  close(H.relativeError(4180, 4180), 0, 1e-12, "no error when they agree");
  assert.throws(() => H.relativeError(1440, 0), /أكبر من صفر/);
});

test("nonsense input is refused, not guessed", () => {
  assert.throws(() => H.heatEnergy("abc", 900, 10), /مش رقم/);
  assert.throws(() => H.heatEnergy(1, 0, 10), /أكبر من صفر/);
  assert.throws(() => H.mixtureTemp(1, 4180, "x", 1, 4180, 20), /مش رقم/);
});