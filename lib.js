// Amer Karim Heat and Latent Heat Lab - specific heat, mixtures, electrical heating and latent heat (no DOM)
(function (root) {
  'use strict';

  // Specific heat capacities in J/(kg K), the values the Egyptian course sheet uses
  var MATERIALS = {
    water: 4180,
    ice: 2100,
    steam: 2010,
    aluminium: 900,
    copper: 385,
    iron: 450,
    glass: 840,
    lead: 130,
    brass: 380
  };

  // Latent heats in J/kg
  var LATENT = {
    iceMelt: 334000,      // melting ice
    waterBoil: 2260000,   // boiling water to steam
    steamCondense: 2260000,
    waterFreeze: 334000
  };

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  function specificHeat(material) {
    var key = String(material || '').trim().toLowerCase();
    if (!MATERIALS[key]) throw new Error('المادة ' + material + ' مش موجودة في الجدول');
    return MATERIALS[key];
  }

  // Q = m c dT, in joules
  function heatEnergy(m, c, dT) {
    return pos(m, 'm') * pos(c, 'c') * real(dT, 'dT');
  }

  // The same with a named material
  function heatEnergyOf(material, m, dT) {
    return heatEnergy(m, specificHeat(material), dT);
  }

  // Final temperature when two masses at two temperatures are mixed, no loss to the room
  function mixtureTemp(m1, c1, t1, m2, c2, t2) {
    var a = pos(m1, 'm1') * pos(c1, 'c1');
    var b = pos(m2, 'm2') * pos(c2, 'c2');
    return (a * real(t1, 'T1') + b * real(t2, 'T2')) / (a + b);
  }

  // The specific heat measured in the lab by electrical heating: c = V I t / (m dT)
  function specificHeatFromLab(volts, amps, seconds, m, dT) {
    var q = pos(volts, 'V') * pos(amps, 'I') * pos(seconds, 't');
    var denom = pos(m, 'm') * real(dT, 'dT');
    if (Math.abs(denom) < 1e-12) throw new Error('الفرق في درجة الحرارة مش صفر');
    return q / denom;
  }

  // Latent heat: Q = m L
  function latentEnergy(m, L) {
    return pos(m, 'm') * pos(L, 'L');
  }
  function massFromLatent(q, L) {
    return pos(q, 'Q') / pos(L, 'L');
  }

  // Heating a mass of ice from below zero, melting it, then warming the water
  function iceToWaterEnergy(m, startC, endC) {
    m = pos(m, 'm');
    startC = real(startC, 'start');
    endC = real(endC, 'end');
    if (endC < startC) throw new Error('درجة النهاية لازم تكون أكبر من البداية');
    if (startC > 0 || endC < 0) throw new Error('الأداة دي للحالة من تحت الصفر لحد فوق الصفر');
    var warmingIce = m * MATERIALS.ice * (0 - startC);
    var melting = m * LATENT.iceMelt;
    var warmingWater = m * MATERIALS.water * endC;
    return { warmingIce: warmingIce, melting: melting, warmingWater: warmingWater, total: warmingIce + melting + warmingWater };
  }

  function electricalPower(volts, amps) {
    return pos(volts, 'V') * pos(amps, 'I');
  }
  function electricalEnergy(volts, amps, seconds) {
    return electricalPower(volts, amps) * pos(seconds, 't');
  }

  // The percentage the measured value is off the accepted one, which is what the lab report asks for
  function relativeError(measured, accepted) {
    var a = pos(accepted, 'accepted');
    return (real(measured, 'measured') - a) / a * 100;
  }

  // How much of the electrical energy actually went into the water
  function heaterEfficiency(usefulJ, inputJ) {
    return pos(usefulJ, 'useful') / pos(inputJ, 'input');
  }

  var api = {
    MATERIALS: MATERIALS,
    LATENT: LATENT,
    specificHeat: specificHeat,
    heatEnergy: heatEnergy,
    heatEnergyOf: heatEnergyOf,
    mixtureTemp: mixtureTemp,
    specificHeatFromLab: specificHeatFromLab,
    latentEnergy: latentEnergy,
    massFromLatent: massFromLatent,
    iceToWaterEnergy: iceToWaterEnergy,
    electricalPower: electricalPower,
    electricalEnergy: electricalEnergy,
    heaterEfficiency: heaterEfficiency,
    relativeError: relativeError
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HeatLab = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);