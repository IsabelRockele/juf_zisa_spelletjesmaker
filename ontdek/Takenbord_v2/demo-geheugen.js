// Elk geopend demobord heeft zijn eigen tijdelijke gegevens.
const demoGeheugen = (() => {
  const waarden = new Map();
  return {
    getItem(sleutel) { return waarden.get(sleutel) ?? null; },
    setItem(sleutel, waarde) { waarden.set(sleutel, String(waarde)); }
  };
})();
