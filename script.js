const ctx = document.getElementById('scatterPlot').getContext('2d');

// Adjusted species parameters: two correlated, two not
const speciesParams = {
  red:    { slope: 15,  intercept: 700,  noise: 60 },   // strong positive
  blue:   { slope: -10, intercept: 1600, noise: 50 },   // strong negative
  green:  { slope: 0,   intercept: 1200, noise: 180 },  // no correlation
  orange: { slope: 5,   intercept: 950,  noise: 120 }   // weak positive
};

// Store data separately by species
let speciesData = {
  red: [],
  blue: [],
  green: [],
  orange: []
};

// Initialize chart
let chart = new Chart(ctx, {
  type: 'scatter',
  data: {
    datasets: [
      { label: 'Red species', data: [], pointBackgroundColor: 'red',   pointRadius: 6 },
      { label: 'Blue species', data: [], pointBackgroundColor: 'blue',  pointRadius: 6 },
      { label: 'Green species', data: [], pointBackgroundColor: 'green', pointRadius: 6 },
      { label: 'Orange species', data: [], pointBackgroundColor: 'orange', pointRadius: 6 }
    ]
  },
  options: {
    scales: {
      x: { title: { display: true, text: 'body weight (kg)' }, min: 45, max: 70 },
      y: { title: { display: true, text: 'energy needed (kcal/day)' }, min: 900, max: 1500 }
    },
    plugins: { legend: { position: 'bottom' } }
  }
});

// Generate a datapoint for the selected species
function generateDatapoint(species) {
  const { slope, intercept, noise } = speciesParams[species];
  const x = 45 + Math.random() * 25;
  let y = intercept + slope * (x - 45) + (Math.random() - 0.5) * noise;
  y = Math.max(900, Math.min(1500, y)); // keep in visible range
  return { x, y };
}

// Compute correlation and p-value
function correlationTest(points) {
  const n = points.length;
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const meanX = xs.reduce((a,b)=>a+b,0)/n;
  const meanY = ys.reduce((a,b)=>a+b,0)/n;
  const num = xs.map((x,i)=>(x-meanX)*(ys[i]-meanY)).reduce((a,b)=>a+b,0);
  const den = Math.sqrt(
    xs.map(x=>(x-meanX)**2).reduce((a,b)=>a+b,0) *
    ys.map(y=>(y-meanY)**2).reduce((a,b)=>a+b,0)
  );
  const r = num/den;
  const t = r * Math.sqrt((n-2)/(1-r**2));
  const p = 2 * (1 - jStat.studentt.cdf(Math.abs(t), n-2));
  return { n, r, p };
}

// Add new datapoint
document.getElementById('addPoint').addEventListener('click', () => {
  const species = document.getElementById('species').value;
  const newPoint = generateDatapoint(species);
  speciesData[species].push(newPoint);

  // Update chart dataset for that species
  const datasetIndex = ['red','blue','green','orange'].indexOf(species);
  chart.data.datasets[datasetIndex].data.push(newPoint);
  chart.update();

  // Show test button if any species has >= 5 datapoints
  const hasEnough = Object.values(speciesData).some(arr => arr.length >= 5);
  if (hasEnough) document.getElementById('results').style.display = 'block';
});

// Test correlation for the currently selected species
document.getElementById('testCorrelation').addEventListener('click', () => {
  const species = document.getElementById('species').value;
  const points = speciesData[species];
  if (points.length < 5) {
    document.getElementById('output').innerHTML =
      `You need at least 5 data points for the ${species} species.`;
    return;
  }
  const { n, r, p } = correlationTest(points);
  document.getElementById('output').innerHTML =
    `<b>${species.toUpperCase()} species results:</b><br>n = ${n}<br>r = ${r.toFixed(2)}<br>p = ${p.toExponential(3)}`;
});
