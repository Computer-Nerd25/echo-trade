// Mock stock data (extend for more symbols)
const stockData = [
  { symbol: 'AAPL', price: 189.45, change: 2.34 },
  { symbol: 'GOOGL', price: 141.82, change: -1.25 },
  { symbol: 'MSFT', price: 415.50, change: 5.67 },
  { symbol: 'AMZN', price: 178.23, change: -0.89 },
  { symbol: 'NVDA', price: 895.12, change: 12.45 },
  { symbol: 'META', price: 485.30, change: 3.21 },
  { symbol: 'TSLA', price: 242.84, change: -4.56 },
  { symbol: 'JPM', price: 198.67, change: 1.89 },
  { symbol: 'V', price: 278.34, change: 0.45 },
  { symbol: 'JNJ', price: 158.92, change: -0.34 },
  { symbol: 'WMT', price: 168.45, change: 2.12 },
  { symbol: 'PG', price: 162.78, change: 0.78 },
];

function formatChange(value, price) {
  const sign = value >= 0 ? '+' : '';
  const percent = ((value / price) * 100).toFixed(2);
  return `${sign}$${Math.abs(value).toFixed(2)} (${sign}${percent}%)`;
}

function createStockElements() {
  const tickerContent = document.querySelector('.ticker-content');
  tickerContent.innerHTML = '';

  // Duplicate content for seamless infinite scroll
  const items = [...stockData, ...stockData];

  items.forEach((stock) => {
    const item = document.createElement('div');
    item.className = 'stock-item';

    const changeClass = stock.change >= 0 ? 'positive' : 'negative';
    const changeStr = formatChange(stock.change, stock.price);

    item.innerHTML = `
      <span class="stock-symbol">${stock.symbol}</span>
      <span class="stock-price">$${stock.price.toFixed(2)}</span>
      <span class="stock-change ${changeClass}">${changeStr}</span>
    `;

    tickerContent.appendChild(item);
  });
}

let animationDuration = 40;

function updateAnimationSpeed() {
  const tickerContent = document.querySelector('.ticker-content');
  tickerContent.style.animationDuration = `${animationDuration}s`;
}

function init() {
  createStockElements();
  updateAnimationSpeed();

  const pauseBtn = document.getElementById('pauseBtn');
  const speedUpBtn = document.getElementById('speedUpBtn');
  const speedDownBtn = document.getElementById('speedDownBtn');
  const tickerContent = document.querySelector('.ticker-content');

  let isPaused = false;

  pauseBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    tickerContent.classList.toggle('paused', isPaused);
    pauseBtn.textContent = isPaused ? '▶ Resume' : '⏸ Pause';
  });

  speedUpBtn.addEventListener('click', () => {
    if (animationDuration > 10) {
      animationDuration -= 5;
      updateAnimationSpeed();
    }
  });

  speedDownBtn.addEventListener('click', () => {
    if (animationDuration < 80) {
      animationDuration += 5;
      updateAnimationSpeed();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
