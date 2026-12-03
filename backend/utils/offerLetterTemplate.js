/**
 * Generate formatted Offer Letter data and HTML for HireSphere (Indian Context)
 * @param {Object} data 
 * @returns {String} HTML string
 */
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const generateOfferLetterHTML = ({
  referenceId = '',
  candidateName,
  candidateEmail,
  companyName,
  companyLocation = '',
  companyWebsite = '',
  jobTitle,
  annualSalary,
  currency = 'INR',
  startDate,
  location,
  jobType,
  specialConditions = '',
  recruiterName,
  recruiterEmail,
  issueDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
}) => {
  const formattedSalary = Number(annualSalary || 0).toLocaleString('en-IN');
  const lpaEquivalent = (Number(annualSalary || 0) / 100000).toFixed(1);

  const safeReferenceId = escapeHtml(referenceId);
  const safeCandidateName = escapeHtml(candidateName || 'Candidate');
  const safeCandidateEmail = escapeHtml(candidateEmail);
  const safeCompanyName = escapeHtml(companyName || 'Company');
  const safeCompanyLocation = escapeHtml(companyLocation);
  const safeCompanyWebsite = escapeHtml(companyWebsite);
  const safeJobTitle = escapeHtml(jobTitle || 'Role');
  const safeStartDate = escapeHtml(startDate || 'To be mutually agreed');
  const safeLocation = escapeHtml(location || companyLocation || 'India');
  const safeJobType = escapeHtml(jobType || 'Full-time');
  const safeSpecialConditions = escapeHtml(specialConditions).replace(/\r?\n/g, '<br/>');
  const safeRecruiterName = escapeHtml(recruiterName || 'Talent Acquisition Team');
  const safeSignatoryName = escapeHtml(recruiterName || 'Authorized Signatory');
  const safeRecruiterEmail = escapeHtml(recruiterEmail);
  const safeIssueDate = escapeHtml(issueDate);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Letter of Employment Offer — ${safeCandidateName}</title>
  <style>
    @media print {
      body { padding: 20px; margin: 0; }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      line-height: 1.6;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
      background: #ffffff;
    }
    .header {
      border-bottom: 2px solid #20a7db;
      padding-bottom: 20px;
      margin-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .company-title {
      font-size: 24px;
      font-weight: 800;
      color: #20a7db;
    }
    .company-sub {
      color: #64748b;
      font-size: 13px;
    }
    .date-badge {
      font-size: 13px;
      color: #64748b;
      text-align: right;
    }
    .badge-offer {
      display: inline-block;
      background: #cfecf7;
      color: #16546e;
      padding: 4px 14px;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 12px;
      margin-bottom: 20px;
      letter-spacing: 0.5px;
    }
    .details-table {
      width: 100%;
      border-collapse: collapse;
      margin: 25px 0;
      background: #f8fafc;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }
    .details-table td {
      padding: 12px 18px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 14px;
    }
    .details-table td:first-child {
      font-weight: 600;
      width: 38%;
      color: #475569;
      background: #f1f5f9;
    }
    .highlight {
      color: #0f766e;
      font-weight: 800;
      font-size: 16px;
    }
    .terms-box {
      background: #f8fafc;
      border-left: 3px solid #20a7db;
      padding: 12px 16px;
      margin: 18px 0;
      font-size: 13px;
      color: #334155;
    }
    .signatures {
      margin-top: 50px;
      display: flex;
      justify-content: space-between;
      padding-top: 30px;
      border-top: 1px dashed #cbd5e1;
    }
    .signature-block {
      width: 45%;
    }
    .sig-line {
      border-bottom: 1px solid #94a3b8;
      height: 40px;
      margin-bottom: 8px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="company-title">${safeCompanyName}</div>
      <div class="company-sub">Official Letter of Employment${safeCompanyLocation ? ` • ${safeCompanyLocation}` : ''}${safeCompanyWebsite ? ` • ${safeCompanyWebsite}` : ''}</div>
    </div>
    <div class="date-badge">
      <div>Date: ${safeIssueDate}</div>
      ${safeReferenceId ? `<div style="font-weight: 600; margin-top: 2px;">Ref: ${safeReferenceId}</div>` : ''}
    </div>
  </div>

  <span class="badge-offer">CONFIDENTIAL &amp; OFFICIAL OFFER</span>

  <p>Dear <strong>${safeCandidateName}</strong>${safeCandidateEmail ? ` (${safeCandidateEmail})` : ''},</p>

  <p>
    We are pleased to extend this formal offer of employment for the position of 
    <strong>${safeJobTitle}</strong> with <strong>${safeCompanyName}</strong>. Following our evaluation rounds, we were highly impressed by your professional background, domain expertise, and approach to teamwork.
  </p>

  <table class="details-table">
    <tr>
      <td>Designation / Role</td>
      <td><strong>${safeJobTitle}</strong></td>
    </tr>
    <tr>
      <td>Employment Nature</td>
      <td>${safeJobType}</td>
    </tr>
    <tr>
      <td>Work Location</td>
      <td>${safeLocation}</td>
    </tr>
    <tr>
      <td>Target Date of Joining</td>
      <td><strong>${safeStartDate}</strong></td>
    </tr>
    <tr>
      <td>Total Annual Cost to Company (CTC)</td>
      <td class="highlight">₹${formattedSalary} / annum (${lpaEquivalent} LPA)</td>
    </tr>
    <tr>
      <td>Hiring Authority</td>
      <td>${safeRecruiterName}${safeRecruiterEmail ? ` (${safeRecruiterEmail})` : ''}</td>
    </tr>
  </table>

  ${safeSpecialConditions ? `<div class="terms-box"><strong>Additional Terms &amp; Conditions:</strong><br/>${safeSpecialConditions}</div>` : ''}

  <p>
    This offer is subject to satisfactory verification of professional credentials and background checks as per standard company policy. We look forward to welcoming you to ${safeCompanyName}.
  </p>

  <div class="signatures">
    <div class="signature-block">
      <div class="sig-line"></div>
      <div><strong>${safeSignatoryName}</strong></div>
      <div style="font-size: 12px; color: #64748b;">${safeCompanyName} Talent Acquisition</div>
    </div>
    <div class="signature-block">
      <div class="sig-line"></div>
      <div><strong>${safeCandidateName}</strong></div>
      <div style="font-size: 12px; color: #64748b;">Candidate Acceptance &amp; Signature</div>
    </div>
  </div>
</body>
</html>
  `;
};

module.exports = {
  generateOfferLetterHTML,
};
