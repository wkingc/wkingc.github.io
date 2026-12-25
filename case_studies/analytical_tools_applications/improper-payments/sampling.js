(async () => {
  const form = document.querySelector('.study form');
  const output = form.querySelector('output');
  let population;
  try {
    const response = await fetch('population.json');
    if (!response.ok) return;
    const { size, positive } = await response.json();
    population = new Float64Array(size);
    population.set(positive);
  } catch {
    // Leave the Python download visible when the data cannot be loaded.
    return;
  }

  const total = population.reduce((sum, value) => sum + value, 0);
  const dollars = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  });
  form.hidden = false;
  document.getElementById('fallback').hidden = true;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const n = form.elements.namedItem('size').valueAsNumber;
    const errors = [];
    let within = 0;
    for (let trial = 0; trial < 1000; trial++) {
      // Partial Fisher–Yates shuffle. Every draw starts from the full
      // population, so any ordering left by the previous trial is valid.
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const j = i + Math.floor(Math.random() * (population.length - i));
        const amount = population[j];
        population[j] = population[i];
        population[i] = amount;
        sum += amount;
      }
      const error = Math.abs(sum / n * population.length - total);
      errors.push(error);
      if (error <= total * .2) within++;
    }
    errors.sort((a, b) => a - b);
    const median = (errors[499] + errors[500]) / 2;
    output.innerHTML = 'With ' + n.toLocaleString('en-US') + ' payments per sample, <strong>' +
      within.toLocaleString('en-US') + ' of 1,000 estimates (' + (within / 10).toFixed(1) +
      '%)</strong> fell within 20% of the known total. The median absolute error was <strong>' +
      dollars.format(median) + '</strong>.';
  });
})();
