/**
 * Exact decimal arithmetic (scaled to 6 decimal places via BigInt)
 * with a single ROUND_HALF_UP rule to 2 decimal places for currency.
 */

const SCALE = 1000000n; // 10^6

function toScaled(value) {
  const str = String(value ?? 0).trim();
  if (!/^-?\d+(\.\d+)?$/.test(str)) {
    throw new Error(`Invalid numeric value: ${value}`);
  }
  const negative = str.startsWith('-');
  const unsigned = negative ? str.slice(1) : str;
  const [intPart, fracPart = ''] = unsigned.split('.');
  const paddedFrac = (fracPart + '000000').slice(0, 6);
  const scaled = BigInt(intPart) * SCALE + BigInt(paddedFrac);
  return negative ? -scaled : scaled;
}

function roundHalfUpTo2(scaledValue) {
  // scaledValue is in 10^-6 units; we want 10^-2 units (paise)
  const factor = 10000n; // 10^4
  const negative = scaledValue < 0n;
  const absVal = negative ? -scaledValue : scaledValue;
  const quotient = absVal / factor;
  const remainder = absVal % factor;
  const rounded = remainder >= 5000n ? quotient + 1n : quotient;
  const result = negative ? -rounded : rounded;

  const resNeg = result < 0n;
  const resAbs = resNeg ? -result : result;
  const intPart = resAbs / 100n;
  const fracPart = String(resAbs % 100n).padStart(2, '0');
  return `${resNeg ? '-' : ''}${intPart}.${fracPart}`;
}

function calculateLineGst({
  quantity,
  unitPrice,
  discount = 0,
  gstRate,
  businessStateCode,
  placeOfSupply,
}) {
  const qtyScaled = toScaled(quantity);
  const priceScaled = toScaled(unitPrice);
  const discountScaled = toScaled(discount);
  const rateScaled = toScaled(gstRate);

  // taxable = (qty * price) / SCALE - discount
  const grossScaled = (qtyScaled * priceScaled) / SCALE;
  const taxableScaled = grossScaled - discountScaled;

  if (taxableScaled < 0n) {
    const err = new Error('Discount cannot exceed line subtotal');
    err.statusCode = 400;
    throw err;
  }

  // gst = taxable * rate / 100
  const gstScaled = (taxableScaled * rateScaled) / (100n * SCALE);

  const isIntraState = String(businessStateCode) === String(placeOfSupply);

  let cgstScaled = 0n;
  let sgstScaled = 0n;
  let igstScaled = 0n;

  if (isIntraState) {
    cgstScaled = gstScaled / 2n;
    sgstScaled = gstScaled - cgstScaled;
  } else {
    igstScaled = gstScaled;
  }

  const taxableValue = roundHalfUpTo2(taxableScaled);
  const cgstAmount = roundHalfUpTo2(cgstScaled);
  const sgstAmount = roundHalfUpTo2(sgstScaled);
  const igstAmount = roundHalfUpTo2(igstScaled);

  const totalScaled =
    toScaled(taxableValue) +
    toScaled(cgstAmount) +
    toScaled(sgstAmount) +
    toScaled(igstAmount);

  return {
    taxable_value: taxableValue,
    cgst_amount: cgstAmount,
    sgst_amount: sgstAmount,
    igst_amount: igstAmount,
    total_amount: roundHalfUpTo2(totalScaled),
  };
}

module.exports = {
  toScaled,
  roundHalfUpTo2,
  calculateLineGst,
};
