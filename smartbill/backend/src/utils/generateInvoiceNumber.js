const getFinancialYear = (dateStr, startMonth = 4) => {
  const d = new Date(dateStr);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  if (month >= startMonth) {
    return `${year}-${year + 1}`;
  }
  return `${year - 1}-${year}`;
};

const generateInvoiceNumber = async (client, prefix = 'SB', financialYear) => {
  const { rows } = await client.query(
    'SELECT COUNT(*)::int AS count FROM invoices WHERE financial_year = $1',
    [financialYear]
  );
  const nextSeq = String(rows[0].count + 1).padStart(4, '0');
  return `${prefix}/${financialYear}/${nextSeq}`;
};

module.exports = {
  getFinancialYear,
  generateInvoiceNumber,
};
