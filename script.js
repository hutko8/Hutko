const CONTRACT_SIZE = {
  XAUUSD: 100,
  XAGUSD: 5000,
};

const form = document.querySelector('#position-form');
const errorEl = document.querySelector('#error-message');

const output = {
  direction: document.querySelector('#direction'),
  riskAmount: document.querySelector('#riskAmount'),
  slDistance: document.querySelector('#slDistance'),
  lotSize: document.querySelector('#lotSize'),
  units: document.querySelector('#units'),
  notional: document.querySelector('#notional'),
  margin: document.querySelector('#margin'),
  rr: document.querySelector('#rr'),
  potentialProfit: document.querySelector('#potentialProfit'),
  commission: document.querySelector('#commission'),
  netResult: document.querySelector('#netResult'),
};

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const num = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 4,
});

function readNumber(name) {
  return Number(form.elements[name].value);
}

function setText(id, value) {
  output[id].textContent = value;
}

function validate({
  balance,
  riskPercent,
  leverage,
  entryPrice,
  stopLoss,
  contractSize,
}) {
  if ([balance, riskPercent, leverage, entryPrice, stopLoss].some((v) => !Number.isFinite(v))) {
    return 'Заповни всі поля коректними числами.';
  }

  if (balance <= 0 || riskPercent <= 0 || leverage <= 0 || entryPrice <= 0 || stopLoss <= 0) {
    return 'Усі значення мають бути більше нуля.';
  }

  if (!contractSize) {
    return 'Невідомий інструмент.';
  }

  if (entryPrice === stopLoss) {
    return 'Entry price не може дорівнювати Stop Loss.';
  }

  return null;
}

function calculate(event) {
  event.preventDefault();
  errorEl.textContent = '';

  const instrument = form.elements.instrument.value;
  const contractSize = CONTRACT_SIZE[instrument];
  const balance = readNumber('balance');
  const riskPercent = readNumber('riskPercent');
  const leverage = readNumber('leverage');
  const entryPrice = readNumber('entryPrice');
  const stopLoss = readNumber('stopLoss');
  const takeProfitRaw = form.elements.takeProfit.value;
  const takeProfit = takeProfitRaw ? Number(takeProfitRaw) : null;
  const commissionPerLot = readNumber('commissionPerLot') || 0;

  const error = validate({
    balance,
    riskPercent,
    leverage,
    entryPrice,
    stopLoss,
    contractSize,
  });

  if (error) {
    errorEl.textContent = error;
    return;
  }

  const direction = stopLoss < entryPrice ? 'BUY (Long)' : 'SELL (Short)';
  const slDistance = Math.abs(entryPrice - stopLoss);
  const riskAmount = balance * (riskPercent / 100);

  const lots = riskAmount / (slDistance * contractSize);
  const units = lots * contractSize;
  const notional = units * entryPrice;
  const margin = notional / leverage;
  const commission = lots * commissionPerLot;

  let rrValue = '—';
  let potentialProfitText = '—';
  let netResultText = '—';

  if (Number.isFinite(takeProfit) && takeProfit > 0) {
    const tpDistance = Math.abs(takeProfit - entryPrice);
    const grossProfit = tpDistance * units;
    const rr = tpDistance / slDistance;

    rrValue = `1 : ${num.format(rr)}`;
    potentialProfitText = usd.format(grossProfit);
    netResultText = usd.format(grossProfit - commission);
  }

  setText('direction', direction);
  setText('riskAmount', usd.format(riskAmount));
  setText('slDistance', `${num.format(slDistance)} USD`);
  setText('lotSize', num.format(lots));
  setText('units', num.format(units));
  setText('notional', usd.format(notional));
  setText('margin', usd.format(margin));
  setText('rr', rrValue);
  setText('potentialProfit', potentialProfitText);
  setText('commission', usd.format(commission));
  setText('netResult', netResultText);
}

form.addEventListener('submit', calculate);
form.dispatchEvent(new Event('submit'));
