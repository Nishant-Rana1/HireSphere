/**
 * Indian Currency & Date Formatter Utilities for HireSphere
 */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrNumberFormatter = new Intl.NumberFormat('en-IN');

/**
 * Format raw number to Indian currency (e.g. 500000 -> "₹5,00,000")
 */
export const formatCurrencyINR = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return inrFormatter.format(amount);
};

/**
 * Format salary into standard Indian recruitment formats (LPA or /month)
 * @param {Object} salaryRange { min, max, period, currency }
 * @returns {String} e.g. "₹5 - 8 LPA" or "₹25,000 - ₹40,000/month"
 */
export const formatSalary = (salaryRange) => {
  if (!salaryRange || (!salaryRange.min && !salaryRange.max)) {
    return 'Competitive Compensation';
  }

  const { min = 0, max = 0, period = 'year' } = salaryRange;

  if (period === 'month') {
    if (min && max) {
      return `₹${inrNumberFormatter.format(min)} - ₹${inrNumberFormatter.format(max)}/month`;
    }
    if (min) return `₹${inrNumberFormatter.format(min)}/month`;
    return `Up to ₹${inrNumberFormatter.format(max)}/month`;
  }

  // Annual salary: Display in LPA (Lakhs Per Annum)
  // If stored in raw numbers like 600000 -> 6 LPA
  const minLPA = min >= 100000 ? (min / 100000) : min;
  const maxLPA = max >= 100000 ? (max / 100000) : max;

  const minFormatted = minLPA % 1 === 0 ? minLPA.toFixed(0) : minLPA.toFixed(1);
  const maxFormatted = maxLPA % 1 === 0 ? maxLPA.toFixed(0) : maxLPA.toFixed(1);

  if (min && max) {
    return `₹${minFormatted} - ${maxFormatted} LPA`;
  }
  if (min) return `₹${minFormatted} LPA+`;
  return `Up to ₹${maxFormatted} LPA`;
};

/**
 * Format ISO date string into Indian Standard format (DD MMM YYYY)
 * @param {String|Date} dateVal 
 * @returns {String} e.g. "24 Nov 2026"
 */
export const formatDateIST = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
};
