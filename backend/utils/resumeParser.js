const fs = require('fs');
const pdfParse = require('pdf-parse');

const COMMON_SKILLS_DATABASE = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Golang', 'Rust', 'Swift', 'Kotlin', 'Scala', 'R', 'SQL', 'PL/SQL', 'Bash', 'Shell Scripting',
  'React', 'React.js', 'Next.js', 'Vue', 'Vue.js', 'Nuxt.js', 'Angular', 'Svelte', 'Redux', 'Redux Toolkit', 'Zustand', 'React Query', 'HTML', 'HTML5',
  'CSS', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'Material UI', 'Chakra UI', 'Sass', 'SCSS', 'Less', 'jQuery',
  'Node.js', 'Express', 'Express.js', 'NestJS', 'Fastify', 'Django', 'Flask', 'FastAPI', 'Spring', 'Spring Boot', 'Hibernate', 'ASP.NET', '.NET', 'Laravel', 'Ruby on Rails',
  'MongoDB', 'Mongoose', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Cassandra', 'Elasticsearch', 'DynamoDB', 'Firebase', 'Supabase', 'Prisma', 'Oracle',
  'AWS', 'Amazon Web Services', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab CI', 'Git', 'GitHub', 'GitLab', 'Bitbucket', 'Linux', 'Ubuntu', 'Nginx', 'Apache', 'Terraform', 'Ansible',
  'REST API', 'RESTful APIs', 'GraphQL', 'gRPC', 'WebSockets', 'Socket.IO', 'Microservices', 'System Design', 'OOP', 'Data Structures', 'Algorithms',
  'Jest', 'Mocha', 'Chai', 'Cypress', 'Playwright', 'Selenium', 'JUnit', 'PyTest', 'Postman', 'Swagger',
  'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Keras', 'OpenCV', 'Power BI', 'Tableau', 'Excel', 'ETL', 'Apache Spark', 'Kafka', 'Airflow',
  'React Native', 'Flutter', 'Android', 'iOS',
  'Figma', 'Adobe XD', 'Sketch', 'UI/UX', 'Wireframing', 'Prototyping', 'Design Systems',
  'Agile', 'Scrum', 'Jira', 'Confluence', 'Project Management', 'Product Management', 'Communication', 'Problem Solving',
];

const SKILL_CATEGORY_PREFIXES = [
  'languages', 'programming languages', 'frontend', 'front-end', 'backend', 'back-end',
  'backend & apis', 'frontend & ui', 'database', 'databases', 'database & tools', 'databases & tools',
  'frameworks', 'frameworks & libraries', 'libraries', 'tools', 'developer tools', 'tools & platforms',
  'cloud', 'cloud & devops', 'devops', 'devops & cloud', 'testing', 'testing & qa', 'qa',
  'design', 'design tools', 'soft skills', 'core skills', 'technical skills', 'other', 'others', 'technologies',
];

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const KNOWN_CITIES = [
  'Chandigarh', 'Mohali', 'Panchkula', 'Noida', 'Greater Noida', 'Gurugram', 'Gurgaon',
  'New Delhi', 'Delhi', 'NCR', 'Bangalore', 'Bengaluru', 'Hyderabad', 'Pune', 'Mumbai',
  'Navi Mumbai', 'Thane', 'Jaipur', 'Lucknow', 'Amritsar', 'Ludhiana', 'Jalandhar',
  'Dehradun', 'Chennai', 'Kolkata', 'Ahmedabad', 'Indore', 'Surat', 'Kochi', 'Bhopal',
  'Nagpur', 'Patna', 'Bhubaneswar', 'Coimbatore', 'Vadodara', 'Visakhapatnam', 'Remote', 'India',
];

const JOB_TITLE_REGEX = /\b(developer|engineer|architect|manager|lead|intern|internship|trainee|analyst|designer|consultant|specialist|administrator|scientist|coordinator|executive|officer|director|head|associate|fellow|programmer|tester|qa|devops|sre|full[\s-]?stack|front[\s-]?end|back[\s-]?end|software|data|product|ui\/ux|web|mobile|cloud|apprentice)\b/i;
const COMPANY_CUE_REGEX = /\b(technologies|technology|tech|solutions|systems|infotech|infosys|labs|studio|pvt|ltd|inc|corp|llc|llp|group|services|consulting|digital|software|hub|global|works|media|bank|fintech|enterprises|ventures|networks|india|limited|private)\b/i;
const DEGREE_REGEX = /\b(b\.?\s*tech|m\.?\s*tech|b\.?\s*e\.?|m\.?\s*e\.?|b\.?\s*sc|m\.?\s*sc|b\.?\s*c\.?\s*a|m\.?\s*c\.?\s*a|b\.?\s*b\.?\s*a|m\.?\s*b\.?\s*a|b\.?\s*com|m\.?\s*com|ph\.?\s*d|bachelor(?:'s)?|master(?:'s)?|diploma|associate|pgdm|post\s+graduate|higher\s+secondary|senior\s+secondary|secondary|intermediate|high\s+school|class\s*(?:xii|12|x|10)|12th|10th|hsc|ssc|cbse|icse)\b/i;
const INSTITUTION_REGEX = /\b(university|college|institute|institution|school|academy|iit|nit|iiit|pec|bits|polytechnic|vidyalaya|convent|campus|faculty)\b/i;
const BULLET_PREFIX_REGEX = /^(?:[•●▪◦‣▸►\-*]+|\d+[.)])\s+/;

/**
 * Custom pdf-parse page renderer that reconstructs rows by Y-coordinate and preserves column gaps.
 */
function renderPageWithLayout(pageData) {
  const renderOptions = {
    normalizeWhitespace: true,
    disableCombineTextItems: false,
  };

  return pageData.getTextContent(renderOptions).then((textContent) => {
    const items = (textContent.items || []).filter((item) => item.str && item.str.trim() !== '');
    if (items.length === 0) return '';

    const rows = [];
    for (const item of items) {
      const x = item.transform ? item.transform[4] : 0;
      const y = item.transform ? item.transform[5] : 0;
      const width = item.width || item.str.length * 4;

      let row = rows.find((r) => Math.abs(r.y - y) <= 3);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ str: item.str, x, y, width });
    }

    rows.sort((a, b) => b.y - a.y);

    const lines = rows.map((row) => {
      row.items.sort((a, b) => a.x - b.x);
      let line = '';
      let prevEnd = null;
      for (const item of row.items) {
        const text = item.str;
        if (prevEnd !== null) {
          const gap = item.x - prevEnd;
          if (gap > 16) {
            line += '   ';
          } else if (gap > 1.5 && !line.endsWith(' ') && !text.startsWith(' ')) {
            line += ' ';
          }
        }
        line += text;
        prevEnd = item.x + item.width;
      }
      return line.replace(/\s+$/, '');
    });

    return lines.filter((l) => l.trim().length > 0).join('\n');
  });
}

function cleanRawLines(rawText) {
  return String(rawText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\u00a0/g, ' ').replace(/\s+$/g, ''))
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return false;
      // Strip page footer artifacts such as "Page 1 of 2" or "Ananya Sharma — Resume   Page 1 of 1"
      if (/^(?:.*?\s+)?page\s+\d+(?:\s+of\s+\d+)?$/i.test(trimmed)) return false;
      return true;
    });
}

function detectSectionKey(line) {
  const cleaned = line
    .trim()
    .replace(/^[-–—•*_#\s]+/, '')
    .replace(/[:\-–—\s]+$/, '')
    .toLowerCase();

  if (!cleaned || cleaned.length > 50 || cleaned.split(/\s+/).length > 6) return null;

  if (/^(?:professional\s+summary|executive\s+summary|career\s+summary|profile\s+summary|summary|about\s+me|career\s+objective|objective|profile)$/.test(cleaned)) {
    return 'summary';
  }
  if (/^(?:technical\s+skills|core\s+competencies|key\s+skills|skills\s*(?:&|and)\s*technologies|technologies|tech\s+stack|tools\s*(?:&|and)\s*technologies|areas\s+of\s+expertise|skills)$/.test(cleaned)) {
    return 'skills';
  }
  if (/^(?:work\s+experience|professional\s+experience|employment\s+history|work\s+history|career\s+history|relevant\s+experience|experience\s*(?:&|and)\s*internships|experience)$/.test(cleaned)) {
    return 'experience';
  }
  if (/^(?:internships|internship\s+experience)$/.test(cleaned)) {
    return 'internships';
  }
  if (/^(?:education|academic\s+qualifications|educational\s+background|academic\s+history|academic\s+background|education\s*(?:&|and)\s*qualifications|qualifications|academics)$/.test(cleaned)) {
    return 'education';
  }
  if (/^(?:projects|key\s+projects|academic\s+projects|personal\s+projects|notable\s+projects|selected\s+projects|project\s+work)$/.test(cleaned)) {
    return 'projects';
  }
  if (/^(?:certifications|licenses\s*(?:&|and)\s*certifications|certificates|courses\s*(?:&|and)\s*certifications|professional\s+certifications|credentials)$/.test(cleaned)) {
    return 'certifications';
  }
  if (/^(?:awards|honors\s*(?:&|and)\s*awards|honours\s*(?:&|and)\s*awards|honors|honours|recognition)$/.test(cleaned)) {
    return 'awards';
  }
  if (/^(?:achievements|awards\s*(?:&|and)\s*achievements|key\s+achievements|accomplishments)$/.test(cleaned)) {
    return 'achievements';
  }
  if (/^(?:links|social\s+links|profiles|portfolio)$/.test(cleaned)) {
    return 'links';
  }
  return null;
}

function splitIntoSections(lines) {
  const sections = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    internships: [],
    education: [],
    projects: [],
    certifications: [],
    achievements: [],
    awards: [],
    links: [],
  };

  let current = 'header';
  for (const line of lines) {
    const trimmed = line.trim();
    const detected = detectSectionKey(trimmed);
    if (detected) {
      current = detected;
      continue;
    }
    // Handle inline heading like "SKILLS: React, Node.js"
    const inlineColonMatch = trimmed.match(/^([A-Za-z &/]{3,35}):\s+(.+)$/);
    if (inlineColonMatch) {
      const possibleHeading = detectSectionKey(inlineColonMatch[1]);
      if (possibleHeading) {
        current = possibleHeading;
        sections[current].push(inlineColonMatch[2].trim());
        continue;
      }
    }
    sections[current].push(line);
  }
  return sections;
}

function normalizeUrl(url) {
  if (!url) return '';
  const cleaned = url.trim().replace(/[),.;]+$/, '');
  if (!cleaned) return '';
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return `https://${cleaned}`;
}

function extractUrls(text) {
  const sanitized = String(text || '').replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ');
  const regex = /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s|,;)]*)?/gi;
  const matches = sanitized.match(regex) || [];
  return matches.filter((m) => {
    const lower = m.toLowerCase();
    // Exclude tech tokens like Node.js, React.js, Next.js, Vue.js, Express.js, Tailwind.css
    if (lower.includes('@')) return false;
    if (/\.(?:js|ts|jsx|tsx|css|html|json|py|java|cpp|pdf|png|jpg|jpeg)$/i.test(lower)) return false;
    if (/^(?:node|react|next|vue|nuxt|express|socket|chart|three|d3)\.js$/i.test(lower)) return false;
    return /\.(?:com|in|org|net|io|dev|co|app|me|tech|edu|ai|xyz|info)(?:\/|$)/i.test(lower);
  });
}

function parseHeaderInfo(headerLines, fullText) {
  const headerText = headerLines.join('\n');
  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0].toLowerCase() : '';

  // Match Indian & international phone numbers
  let phone = '';
  const phoneCandidates = fullText.match(/(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?){2,4}\d{3,5}/g) || [];
  for (const cand of phoneCandidates) {
    const digits = cand.replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 13 && !/^(19|20)\d{2}/.test(digits)) {
      phone = cand.trim();
      break;
    }
  }

  // Extract profile links
  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9._%-]+/i);
  const linkedin = linkedinMatch ? normalizeUrl(linkedinMatch[0]) : '';

  const githubMatches = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9._%-]+(?:\/[a-zA-Z0-9._%-]+)?/gi) || [];
  let github = '';
  for (const gm of githubMatches) {
    const pathParts = gm.replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '').split('/').filter(Boolean);
    if (pathParts.length === 1) {
      github = normalizeUrl(gm);
      break;
    }
  }
  if (!github && githubMatches.length > 0) {
    const first = githubMatches[0].replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '').split('/').filter(Boolean);
    github = normalizeUrl(`github.com/${first[0]}`);
  }

  // Extract portfolio URL from header lines (or explicit Portfolio: label anywhere)
  let portfolio = '';
  const explicitPortfolio = fullText.match(/portfolio\s*[:\-]\s*((?:https?:\/\/)?[^\s|,;]+)/i);
  if (explicitPortfolio) {
    portfolio = normalizeUrl(explicitPortfolio[1]);
  } else {
    const headerUrls = extractUrls(headerText);
    for (const u of headerUrls) {
      const lower = u.toLowerCase();
      if (!lower.includes('linkedin.com') && !lower.includes('github.com')) {
        portfolio = normalizeUrl(u);
        break;
      }
    }
  }

  // Name, Headline, Location from headerLines
  let name = '';
  let headline = '';
  let location = '';

  const cleanSegments = [];
  for (const rawLine of headerLines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Split contact line by pipe or bullet
    if (line.includes('|') || line.includes('•')) {
      const parts = line.split(/[|•]/).map((p) => p.trim()).filter(Boolean);
      const isContactLine = parts.some((p) => p.includes('@') || /\d{5}/.test(p) || /linkedin\.com|github\.com/i.test(p));
      if (isContactLine) {
        for (const part of parts) {
          if (part.includes('@') || /linkedin\.com|github\.com/i.test(part)) continue;
          if (phone && part.includes(phone)) continue;
          if (/^\+?\d[\d\s()-]{8,}$/.test(part)) continue;
          if (extractUrls(part).length > 0 && !KNOWN_CITIES.some((c) => part.toLowerCase().includes(c.toLowerCase()))) continue;
          if (!location) {
            location = part.replace(/^(?:location|address|city)\s*[:\-]\s*/i, '').trim();
          }
        }
        continue;
      }
    }

    // Explicit Location label
    const locLabel = line.match(/^(?:location|address|city)\s*[:\-]\s*(.+)$/i);
    if (locLabel) {
      location = locLabel[1].trim();
      continue;
    }

    // Skip pure contact/url lines
    if (line.includes('@') || /^\+?\d[\d\s()-]{8,}$/.test(line)) continue;
    if (/^(?:https?:\/\/)?(?:www\.)?(?:linkedin|github)\.com/i.test(line)) continue;

    cleanSegments.push(line);
  }

  if (cleanSegments.length > 0) {
    // First clean short line without job-role/pipe separators is usually Full Name
    const first = cleanSegments[0];
    if (!first.includes('|') && first.split(/\s+/).length <= 5 && !/\d{4}/.test(first)) {
      name = first.replace(/\s{2,}.*$/, '').trim();
    }
    // Look for headline in remaining header lines
    for (let i = name ? 1 : 0; i < cleanSegments.length; i++) {
      const seg = cleanSegments[i];
      if (!location && KNOWN_CITIES.some((c) => new RegExp(`\\b${c}\\b`, 'i').test(seg)) && !JOB_TITLE_REGEX.test(seg) && seg.length < 55) {
        location = seg;
        continue;
      }
      if (!headline && seg.length <= 140) {
        headline = seg;
      }
    }
  }

  return {
    name,
    email,
    phone,
    location,
    headline,
    profileLinks: { linkedin, github, portfolio },
  };
}

function parseSingleDate(str) {
  if (!str) return null;
  const cleaned = str.trim().replace(/['’,]/g, ' ').replace(/\s+/g, ' ');
  if (/^(present|current|now|ongoing|till\s*date)$/i.test(cleaned)) {
    return { isPresent: true, date: null, year: null };
  }

  // MM/YYYY or YYYY-MM
  let m = cleaned.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) {
    const month = Math.max(0, Math.min(11, parseInt(m[1], 10) - 1));
    const year = parseInt(m[2], 10);
    return { isPresent: false, date: new Date(Date.UTC(year, month, 1)), year };
  }

  m = cleaned.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (m) {
    const year = parseInt(m[1], 10);
    const month = Math.max(0, Math.min(11, parseInt(m[2], 10) - 1));
    return { isPresent: false, date: new Date(Date.UTC(year, month, 1)), year };
  }

  // Month YYYY or Month YY (e.g. Jul 2023, May 22)
  m = cleaned.match(/^([A-Za-z]+)\s+(\d{2,4})$/);
  if (m) {
    const monthIdx = MONTH_MAP[m[1].toLowerCase()];
    if (monthIdx !== undefined) {
      let year = parseInt(m[2], 10);
      if (year < 100) year += year > 50 ? 1900 : 2000;
      return { isPresent: false, date: new Date(Date.UTC(year, monthIdx, 1)), year };
    }
  }

  // YYYY only
  m = cleaned.match(/^((?:19|20)\d{2})$/);
  if (m) {
    const year = parseInt(m[1], 10);
    return { isPresent: false, date: new Date(Date.UTC(year, 0, 1)), year };
  }

  return null;
}

function toISODateString(d) {
  if (!d || !(d instanceof Date) || Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

function parseDateRangeFromLine(line) {
  const token = `(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\\s*(?:['’]\\d{2}|\\d{4})|\\d{1,2}\\/\\d{4}|\\d{4}-\\d{1,2}|(?:19|20)\\d{2})`;
  const endToken = `(?:Present|Current|Now|Ongoing|Till\\s*Date|${token})`;
  const rangeRegex = new RegExp(`(${token})\\s*(?:-|–|—|to)\\s*(${endToken})`, 'i');

  const match = line.match(rangeRegex);
  if (!match) return null;

  const startParsed = parseSingleDate(match[1]);
  const endParsed = parseSingleDate(match[2]);
  if (!startParsed || !endParsed) return null;

  const strippedLine = line
    .replace(match[0], '')
    .replace(/\(\s*\)/g, '')
    .replace(/^[|\s,–—-]+|[|\s,–—-]+$/g, '')
    .trim();

  return {
    startDate: toISODateString(startParsed.date),
    endDate: endParsed.isPresent ? '' : toISODateString(endParsed.date),
    current: Boolean(endParsed.isPresent),
    startYear: startParsed.year,
    endYear: endParsed.year,
    matchedText: match[0],
    strippedLine,
  };
}

function parseSkillsSection(skillLines, fullText) {
  const skills = [];
  const seen = new Set();

  const addSkill = (raw) => {
    const s = raw.trim().replace(/^[•●▪◦\-*]+\s*/, '').replace(/[.;]+$/, '').trim();
    if (!s || s.length < 1 || s.length > 35) return;
    if (/^(and|or|with|using|including|etc)$/i.test(s)) return;
    // Reject obvious sentences
    if (s.split(/\s+/).length > 4) return;
    const key = s.toLowerCase();
    if (SKILL_CATEGORY_PREFIXES.includes(key)) return;
    if (!seen.has(key)) {
      seen.add(key);
      skills.push(s);
    }
  };

  for (const rawLine of skillLines) {
    let line = rawLine.trim();
    if (!line) continue;

    // Strip "Category: ..." or "Category   ..." or "Category ..." prefix
    const colonSplit = line.match(/^([^:]{2,35}):\s*(.+)$/);
    if (colonSplit && SKILL_CATEGORY_PREFIXES.includes(colonSplit[1].trim().toLowerCase())) {
      line = colonSplit[2];
    } else if (colonSplit && colonSplit[1].split(/\s+/).length <= 3) {
      line = colonSplit[2];
    } else {
      // Check multi-space / tab split or known category prefix without colon (e.g. "Languages JavaScript, TypeScript")
      const wideSplit = line.match(/^([A-Za-z &/]{3,30})\s{2,}(.+)$/);
      if (wideSplit && SKILL_CATEGORY_PREFIXES.includes(wideSplit[1].trim().toLowerCase())) {
        line = wideSplit[2];
      } else {
        const sortedPrefixes = [...SKILL_CATEGORY_PREFIXES].sort((a, b) => b.length - a.length);
        for (const pref of sortedPrefixes) {
          const prefRegex = new RegExp(`^${pref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(.+)$`, 'i');
          const m = line.match(prefRegex);
          if (m) {
            line = m[1];
            break;
          }
        }
      }
    }

    const tokens = line.split(/[,•|;]+/);
    for (const token of tokens) {
      addSkill(token);
    }
  }

  // Supplement from known skills dictionary across the entire text (word-boundary safe)
  const lowerFull = fullText.toLowerCase();
  for (const skill of COMMON_SKILLS_DATABASE) {
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // For symbols like C++ / C# / .NET avoid trailing \b issue
    const pattern = /[a-z0-9]$/i.test(skill)
      ? new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i')
      : new RegExp(`(?:^|[^a-z0-9])${escaped}(?:\\s|$|[,;|)])`, 'i');
    if (pattern.test(lowerFull)) {
      seen.add(key);
      skills.push(skill);
    }
  }

  return skills;
}

function splitRoleAndCompany(line) {
  const trimmed = line.trim();

  // Pattern 1: "Role at Company" or "Role @ Company"
  let m = trimmed.match(/^(.+?)\s+(?:@|at)\s+(.+)$/i);
  if (m) return { left: m[1].trim(), right: m[2].trim() };

  // Pattern 2: Column separator (2+ spaces, tab, pipe, em-dash)
  const parts = trimmed.split(/\s{2,}|\t|\s+[|—–]\s+|\s+-\s+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { left: parts[0], right: parts.slice(1).join(' — ') };
  }

  // Pattern 3: Known Role + Company on same single-spaced line (e.g. "Software Developer CloudWorks Technologies")
  const tokens = trimmed.split(/\s+/);
  if (tokens.length >= 3 && tokens.length <= 10) {
    for (let i = 1; i < tokens.length; i++) {
      const leftPart = tokens.slice(0, i).join(' ');
      const rightPart = tokens.slice(i).join(' ');
      if (JOB_TITLE_REGEX.test(leftPart) && !JOB_TITLE_REGEX.test(rightPart) && COMPANY_CUE_REGEX.test(rightPart)) {
        return { left: leftPart, right: rightPart };
      }
      if (COMPANY_CUE_REGEX.test(leftPart) && !COMPANY_CUE_REGEX.test(rightPart) && JOB_TITLE_REGEX.test(rightPart)) {
        return { left: rightPart, right: leftPart };
      }
    }
  }

  return null;
}

function extractLocationFromSegment(segment) {
  if (!segment) return { text: '', location: '' };
  const parts = segment.split(/\s*[|,]\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    if (KNOWN_CITIES.some((c) => new RegExp(`\\b${c}\\b`, 'i').test(last)) || /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?$/.test(last)) {
      if (!COMPANY_CUE_REGEX.test(last) && !JOB_TITLE_REGEX.test(last)) {
        return { text: parts.slice(0, -1).join(', '), location: last };
      }
    }
  }
  return { text: segment, location: '' };
}

function inferEmploymentType(text, defaultType) {
  if (defaultType) return defaultType;
  if (/\b(intern|internship|trainee|apprentice)\b/i.test(text)) return 'Internship';
  if (/\bpart[\s-]?time\b/i.test(text)) return 'Part-time';
  if (/\b(contract|freelance|contractor)\b/i.test(text)) return 'Contract';
  return 'Full-time';
}

function isLikelyExperienceHeader(line, nextLine) {
  const trimmed = line.trim();
  if (!trimmed || BULLET_PREFIX_REGEX.test(trimmed)) return false;
  if (trimmed.length > 120 || trimmed.endsWith('.')) return false;
  if (parseDateRangeFromLine(trimmed)) return true;
  if (splitRoleAndCompany(trimmed)) return true;
  if (nextLine && parseDateRangeFromLine(nextLine.trim())) return true;
  if (JOB_TITLE_REGEX.test(trimmed) && trimmed.split(/\s+/).length <= 7) return true;
  return false;
}

function parseExperienceSection(lines, defaultType = '') {
  const entries = [];
  let current = null;
  let descriptionLines = [];

  const flushCurrent = () => {
    if (!current) return;
    if (descriptionLines.length > 0) {
      current.description = descriptionLines.join('\n').trim();
    }
    if (current.title || current.company) {
      current.employmentType = inferEmploymentType(`${current.title} ${current.company}`, defaultType);
      entries.push(current);
    }
    current = null;
    descriptionLines = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();
    if (!line) continue;

    const isBullet = BULLET_PREFIX_REGEX.test(line);
    if (isBullet) {
      const cleanedBullet = line.replace(BULLET_PREFIX_REGEX, '').trim();
      if (current) {
        descriptionLines.push(`• ${cleanedBullet}`);
      }
      continue;
    }

    const nextLine = lines[i + 1] ? lines[i + 1].trim() : '';
    const dateInfo = parseDateRangeFromLine(line);
    const split = splitRoleAndCompany(dateInfo ? dateInfo.strippedLine : line);

    // Check if this is a second header line (e.g., Company + Dates right after Title line)
    if (current && descriptionLines.length === 0 && !current.company && (dateInfo || COMPANY_CUE_REGEX.test(line) || line.split(/\s+/).length <= 7)) {
      const textPart = dateInfo ? dateInfo.strippedLine : line;
      if (dateInfo) {
        current.startDate = current.startDate || dateInfo.startDate;
        current.endDate = current.endDate || dateInfo.endDate;
        current.current = current.current || dateInfo.current;
      }
      if (textPart) {
        const { text, location } = extractLocationFromSegment(textPart);
        current.company = text;
        if (location && !current.location) current.location = location;
      }
      continue;
    }

    if (isLikelyExperienceHeader(line, nextLine)) {
      flushCurrent();
      current = {
        title: '',
        company: '',
        location: '',
        employmentType: defaultType,
        startDate: dateInfo ? dateInfo.startDate : '',
        endDate: dateInfo ? dateInfo.endDate : '',
        current: dateInfo ? dateInfo.current : false,
        description: '',
      };

      const body = dateInfo ? dateInfo.strippedLine : line;
      const bodySplit = splitRoleAndCompany(body);
      if (bodySplit) {
        const leftIsCompany = COMPANY_CUE_REGEX.test(bodySplit.left) && !JOB_TITLE_REGEX.test(bodySplit.left);
        const roleStr = leftIsCompany ? bodySplit.right : bodySplit.left;
        const compStr = leftIsCompany ? bodySplit.left : bodySplit.right;
        const { text: cleanComp, location } = extractLocationFromSegment(compStr);
        current.title = roleStr;
        current.company = cleanComp;
        current.location = location;
      } else if (body) {
        if (COMPANY_CUE_REGEX.test(body) && !JOB_TITLE_REGEX.test(body)) {
          const { text: cleanComp, location } = extractLocationFromSegment(body);
          current.company = cleanComp;
          current.location = location;
        } else {
          current.title = body;
        }
      }
      continue;
    }

    // Continuation of a bullet/description paragraph
    if (current) {
      if (descriptionLines.length > 0 && /^[a-z]/.test(line)) {
        descriptionLines[descriptionLines.length - 1] += ` ${line}`;
      } else {
        descriptionLines.push(line);
      }
    }
  }

  flushCurrent();
  return entries;
}

function calculateNonOverlappingExperienceYears(experiences, fullText) {
  const intervals = [];
  const nowMs = Date.now();

  for (const exp of experiences) {
    if (!exp.startDate) continue;
    const startMs = new Date(exp.startDate).getTime();
    const endMs = exp.current ? nowMs : (exp.endDate ? new Date(exp.endDate).getTime() : NaN);
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
      intervals.push([startMs, endMs]);
    }
  }

  if (intervals.length > 0) {
    intervals.sort((a, b) => a[0] - b[0]);
    const merged = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = intervals[i];
      if (curr[0] <= prev[1]) {
        prev[1] = Math.max(prev[1], curr[1]);
      } else {
        merged.push(curr);
      }
    }
    const totalMs = merged.reduce((sum, [s, e]) => sum + (e - s), 0);
    const years = totalMs / (1000 * 60 * 60 * 24 * 365.25);
    return Math.round(years * 10) / 10;
  }

  // Fallback to explicit years-of-experience mention in summary/text when dates weren't provided
  const expMatch = fullText.match(/(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:hands-on\s+|professional\s+|industry\s+|total\s+)?(?:experience|exp)\b/i);
  return expMatch ? parseFloat(expMatch[1]) : 0;
}

function parseDegreeAndField(text) {
  let clean = text.trim();
  let fieldOfStudy = '';

  // Pattern: "B.Tech in Computer Science & Engineering" or "Bachelor of Technology in IT"
  let m = clean.match(/^(.+?)\s+(?:in|of)\s+([A-Za-z0-9 &,./()-]{3,})$/i);
  if (m && DEGREE_REGEX.test(m[1]) && !/^bachelor|master|doctor|associate$/i.test(m[1].trim())) {
    clean = m[1].trim();
    fieldOfStudy = m[2].trim();
  } else {
    // Pattern: "Bachelor of Science in Computer Science"
    m = clean.match(/^((?:Bachelor|Master|Doctor)\s+of\s+[A-Za-z]+)\s+(?:in|–|-)\s+(.+)$/i);
    if (m) {
      clean = m[1].trim();
      fieldOfStudy = m[2].trim();
    } else {
      // Pattern: "B.Tech (Computer Science)"
      m = clean.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
      if (m && DEGREE_REGEX.test(m[1])) {
        clean = m[1].trim();
        fieldOfStudy = m[2].trim();
      }
    }
  }

  return { degree: clean, fieldOfStudy };
}

function parseEducationSection(lines) {
  const entries = [];
  let current = null;

  const flushCurrent = () => {
    if (!current) return;
    if (current.degree || current.institution) {
      entries.push(current);
    }
    current = null;
  };

  for (const rawLine of lines) {
    let line = rawLine.trim().replace(BULLET_PREFIX_REGEX, '').trim();
    if (!line) continue;

    // Extract grade/CGPA/Percentage
    let grade = '';
    const gradeMatch = line.match(/(?:CGPA|GPA|Grade|Score|Percentage|Marks)\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*[0-9]+(?:\.[0-9]+)?)?\s*%?)|([0-9]+(?:\.[0-9]+)?\s*(?:\/\s*(?:10|4(?:\.0)?)|%|CGPA|GPA))/i);
    if (gradeMatch) {
      grade = (gradeMatch[0] || '').trim().replace(/^[:\-\s]+/, '');
      line = line.replace(gradeMatch[0], '').replace(/[|,;\s]+$/g, '').trim();
    }

    // Extract years
    const dateInfo = parseDateRangeFromLine(line);
    let startYear = dateInfo ? dateInfo.startYear : null;
    let endYear = dateInfo ? dateInfo.endYear : null;
    if (dateInfo) {
      line = dateInfo.strippedLine;
    } else {
      const singleYear = line.match(/\b(?:Class\s+of|Graduated|Batch|Year)?\s*((?:19|20)\d{2})\b/i);
      if (singleYear) {
        endYear = parseInt(singleYear[1], 10);
        line = line.replace(singleYear[0], '').replace(/[|,;\s()–-]+$/g, '').trim();
      }
    }

    const hasDegree = DEGREE_REGEX.test(line);
    const hasInstitution = INSTITUTION_REGEX.test(line);

    // Split if both Degree and Institution are on the same line (separated by pipe, dash, or wide spaces)
    const parts = line.split(/\s{2,}|\t|\s+[|—–]\s+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2 && (hasDegree || hasInstitution)) {
      flushCurrent();
      current = {
        institution: '',
        degree: '',
        fieldOfStudy: '',
        grade: grade || '',
        location: '',
        startYear,
        endYear,
      };
      for (const part of parts) {
        if (DEGREE_REGEX.test(part) && !current.degree) {
          const parsed = parseDegreeAndField(part);
          current.degree = parsed.degree;
          current.fieldOfStudy = parsed.fieldOfStudy;
        } else if (!current.institution) {
          const { text, location } = extractLocationFromSegment(part);
          current.institution = text;
          current.location = location;
        } else if (!current.location) {
          current.location = part;
        }
      }
      continue;
    }

    if (hasDegree) {
      if (!current || current.degree) {
        flushCurrent();
        current = {
          institution: '',
          degree: '',
          fieldOfStudy: '',
          grade: grade || '',
          location: '',
          startYear,
          endYear,
        };
      } else {
        if (grade && !current.grade) current.grade = grade;
        if (startYear && !current.startYear) current.startYear = startYear;
        if (endYear && !current.endYear) current.endYear = endYear;
      }
      const parsed = parseDegreeAndField(line);
      current.degree = parsed.degree;
      current.fieldOfStudy = parsed.fieldOfStudy;
      continue;
    }

    if (hasInstitution) {
      if (!current || current.institution) {
        flushCurrent();
        current = {
          institution: '',
          degree: '',
          fieldOfStudy: '',
          grade: grade || '',
          location: '',
          startYear,
          endYear,
        };
      } else {
        if (grade && !current.grade) current.grade = grade;
        if (startYear && !current.startYear) current.startYear = startYear;
        if (endYear && !current.endYear) current.endYear = endYear;
      }
      const { text, location } = extractLocationFromSegment(line);
      current.institution = text;
      if (location && !current.location) current.location = location;
      continue;
    }

    // Metadata line for current education entry (grade, year, location, specialization)
    if (current) {
      if (grade && !current.grade) current.grade = grade;
      if (startYear && !current.startYear) current.startYear = startYear;
      if (endYear && !current.endYear) current.endYear = endYear;
      if (line) {
        if (KNOWN_CITIES.some((c) => new RegExp(`\\b${c}\\b`, 'i').test(line)) && !current.location && line.length < 40) {
          current.location = line;
        } else if (!current.fieldOfStudy && line.length < 60 && !/\d/.test(line)) {
          current.fieldOfStudy = line;
        }
      }
    }
  }

  flushCurrent();
  return entries;
}

function parseProjectsSection(lines) {
  const projects = [];
  let current = null;
  let descLines = [];

  const flushCurrent = () => {
    if (!current) return;
    current.description = descLines.join('\n').trim();
    // Auto-detect tech stack from description if none captured explicitly
    if (current.technologies.length === 0) {
      const combined = `${current.title} ${current.description}`.toLowerCase();
      for (const skill of COMMON_SKILLS_DATABASE) {
        const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (/[a-z0-9]$/i.test(skill) && new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(combined)) {
          if (!current.technologies.includes(skill)) current.technologies.push(skill);
        }
      }
    }
    if (current.title) {
      projects.push(current);
    }
    current = null;
    descLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const isBullet = BULLET_PREFIX_REGEX.test(line);
    const urls = extractUrls(line);

    // Explicit tech stack line
    const techMatch = line.match(/^(?:technologies|tech\s*stack|built\s*with|tools|stack)\s*[:\-]\s*(.+)$/i);
    if (techMatch && current) {
      const techs = techMatch[1].split(/[,|•;]+/).map((t) => t.trim()).filter((t) => t && t.length <= 35);
      current.technologies = Array.from(new Set([...current.technologies, ...techs]));
      continue;
    }

    // Explicit link line
    const linkMatch = line.match(/^(?:link|url|github|repo|repository|live|demo)\s*[:\-]\s*(.+)$/i);
    if (linkMatch && current) {
      const found = extractUrls(linkMatch[1]);
      if (found.length > 0) current.link = normalizeUrl(found[0]);
      continue;
    }

    if (isBullet) {
      let cleanBullet = line.replace(BULLET_PREFIX_REGEX, '').trim();
      if (current) {
        if (urls.length > 0 && !current.link) {
          current.link = normalizeUrl(urls[0]);
        }
        descLines.push(`• ${cleanBullet}`);
      }
      continue;
    }

    // Project header detection (non-bullet, relatively short, not starting lowercase)
    const isLikelyTitle =
      !line.endsWith('.') &&
      line.length <= 120 &&
      !/^[a-z]/.test(line) &&
      (!current || descLines.length > 0 || line.includes('|') || urls.length > 0);

    if (isLikelyTitle) {
      flushCurrent();
      let titleLine = line;
      let link = '';
      if (urls.length > 0) {
        link = normalizeUrl(urls[0]);
        titleLine = titleLine.replace(urls[0], '').replace(/[|\s–—-]+$/, '').trim();
      }
      const dateInfo = parseDateRangeFromLine(titleLine);
      if (dateInfo) titleLine = dateInfo.strippedLine;

      let title = titleLine;
      let technologies = [];
      const pipeParts = titleLine.split(/\s*[|]\s*|\s{3,}/).map((p) => p.trim()).filter(Boolean);
      if (pipeParts.length >= 2) {
        title = pipeParts[0];
        technologies = pipeParts
          .slice(1)
          .join(',')
          .split(/[,•;]+/)
          .map((t) => t.trim())
          .filter((t) => t && t.length <= 35);
      }

      current = {
        title,
        description: '',
        technologies,
        link,
      };
      continue;
    }

    if (current) {
      if (urls.length > 0 && !current.link) {
        current.link = normalizeUrl(urls[0]);
      }
      descLines.push(line);
    }
  }

  flushCurrent();
  return projects;
}

function parseCertificationsSection(lines) {
  const certs = [];
  let current = null;

  const flushCurrent = () => {
    if (!current) return;
    if (current.name || current.issuingOrg) {
      certs.push(current);
    }
    current = null;
  };

  for (const rawLine of lines) {
    let line = rawLine.trim().replace(BULLET_PREFIX_REGEX, '').trim();
    if (!line) continue;

    // Key-value metadata lines belonging to current cert
    const issuerKv = line.match(/^(?:issuer|issuing\s+organization|organization|provider|issued\s+by)\s*[:\-]\s*(.+)$/i);
    if (issuerKv && current) {
      current.issuingOrg = issuerKv[1].trim();
      continue;
    }
    const issueDateKv = line.match(/^(?:issue\s*date|issued(?:\s+on)?|date)\s*[:\-]\s*(.+)$/i);
    if (issueDateKv && current) {
      const parsed = parseSingleDate(issueDateKv[1]);
      if (parsed && parsed.date) current.issueDate = toISODateString(parsed.date);
      continue;
    }
    const expDateKv = line.match(/^(?:expiration\s*date|expires(?:\s+on)?|expiry|valid\s+until)\s*[:\-]\s*(.+)$/i);
    if (expDateKv && current) {
      const parsed = parseSingleDate(expDateKv[1]);
      if (parsed && parsed.date) current.expirationDate = toISODateString(parsed.date);
      continue;
    }
    const credIdKv = line.match(/^(?:credential\s*id|certificate\s*id|license\s*number|id)\s*[:\-]\s*(.+)$/i);
    if (credIdKv && current) {
      current.credentialId = credIdKv[1].trim();
      continue;
    }
    const credUrlKv = line.match(/^(?:credential\s*url|url|link|verify|verification)\s*[:\-]\s*(.+)$/i);
    if (credUrlKv && current) {
      const urls = extractUrls(credUrlKv[1]);
      if (urls.length > 0) current.credentialUrl = normalizeUrl(urls[0]);
      continue;
    }

    // Single-line certificate entry
    flushCurrent();
    let credentialUrl = '';
    const urls = extractUrls(line);
    if (urls.length > 0) {
      credentialUrl = normalizeUrl(urls[0]);
      line = line.replace(urls[0], '').replace(/[|\s,–—-]+$/, '').trim();
    }

    let credentialId = '';
    const idMatch = line.match(/(?:Credential\s*ID|ID)\s*[:\-]?\s*([A-Za-z0-9-]{4,})/i);
    if (idMatch) {
      credentialId = idMatch[1].trim();
      line = line.replace(idMatch[0], '').replace(/[|\s,–—-]+$/, '').trim();
    }

    let issueDate = '';
    let expirationDate = '';
    const dateRange = parseDateRangeFromLine(line);
    if (dateRange) {
      issueDate = dateRange.startDate;
      expirationDate = dateRange.endDate;
      line = dateRange.strippedLine;
    } else {
      const singleDateMatch = line.match(/(?:Issued\s+)?((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{4}|(?:19|20)\d{2})/i);
      if (singleDateMatch) {
        const parsed = parseSingleDate(singleDateMatch[1]);
        if (parsed && parsed.date) issueDate = toISODateString(parsed.date);
        line = line.replace(singleDateMatch[0], '').replace(/\(\s*\)/g, '').replace(/[|\s,–—-]+$/, '').trim();
      }
    }

    const parts = line.split(/\s*[|—–]\s*|\s{3,}|\s+-\s+|\s+by\s+/i).map((p) => p.trim()).filter(Boolean);
    current = {
      name: parts[0] || line,
      issuingOrg: parts.slice(1).join(' • ') || '',
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
    };
  }

  flushCurrent();
  return certs;
}

function parseListItems(lines) {
  const items = [];
  const seen = new Set();
  for (const raw of lines) {
    const cleaned = raw.trim().replace(BULLET_PREFIX_REGEX, '').trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      items.push(cleaned);
    }
  }
  return items;
}

/**
 * Extract structured information from resume PDF across all CandidateProfile sections.
 * @param {String} filePath - Path to resume PDF file
 * @returns {Promise<Object>} Extracted candidate details
 */
const parseResume = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const uint8Data = new Uint8Array(dataBuffer);
    let pdfData = await pdfParse(uint8Data, {
      max: 0,
      version: 'v2.0.550',
      pagerender: renderPageWithLayout,
    });

    // Fallback to default pdf-parse text if custom pagerender returned empty
    if (!pdfData.text || !pdfData.text.trim()) {
      pdfData = await pdfParse(new Uint8Array(dataBuffer), { max: 0, version: 'v2.0.550' });
    }

    const fullText = pdfData.text || '';
    const lines = cleanRawLines(fullText);
    const sections = splitIntoSections(lines);

    const headerInfo = parseHeaderInfo(sections.header, fullText);
    const bio = sections.summary
      .map((l) => l.trim().replace(BULLET_PREFIX_REGEX, '').trim())
      .filter(Boolean)
      .join(' ');

    const skills = parseSkillsSection(sections.skills, fullText);

    const fullTimeExperiences = parseExperienceSection(sections.experience);
    const internshipExperiences = parseExperienceSection(sections.internships, 'Internship');
    const experience = [...fullTimeExperiences, ...internshipExperiences];

    const totalExperienceYears = calculateNonOverlappingExperienceYears(experience, fullText);
    const education = parseEducationSection(sections.education);
    const projects = parseProjectsSection(sections.projects);
    const certifications = parseCertificationsSection(sections.certifications);

    // Split achievements & awards cleanly
    const rawAchievements = parseListItems(sections.achievements);
    const rawAwards = parseListItems(sections.awards);
    const achievements = [];
    const awards = [...rawAwards];
    for (const item of rawAchievements) {
      if (/\b(award|winner|prize|medal|scholarship|hackathon|dean'?s\s+list|top\s+performer)\b/i.test(item)) {
        if (!awards.includes(item)) awards.push(item);
      } else {
        achievements.push(item);
      }
    }

    // Check links section if any links were missed in header
    if (sections.links.length > 0 && !headerInfo.profileLinks.portfolio) {
      const linkUrls = extractUrls(sections.links.join(' '));
      for (const u of linkUrls) {
        const lower = u.toLowerCase();
        if (!lower.includes('linkedin.com') && !lower.includes('github.com')) {
          headerInfo.profileLinks.portfolio = normalizeUrl(u);
          break;
        }
      }
    }

    return {
      success: true,
      data: {
        name: headerInfo.name || '',
        email: headerInfo.email || '',
        phone: headerInfo.phone || '',
        location: headerInfo.location || '',
        headline: headerInfo.headline || '',
        totalExperienceYears: totalExperienceYears || 0,
        bio: bio || '',
        skills: skills || [],
        experience: experience || [],
        education: education || [],
        projects: projects || [],
        certifications: certifications || [],
        profileLinks: {
          linkedin: headerInfo.profileLinks.linkedin || '',
          github: headerInfo.profileLinks.github || '',
          portfolio: headerInfo.profileLinks.portfolio || '',
        },
        achievements: achievements || [],
        awards: awards || [],
      },
    };
  } catch (err) {
    console.error('[Resume Parser Error]', err.message);
    return {
      success: false,
      message: `Failed to parse resume: ${err.message}`,
      data: {
        name: '',
        email: '',
        phone: '',
        location: '',
        headline: '',
        totalExperienceYears: 0,
        bio: '',
        skills: [],
        experience: [],
        education: [],
        projects: [],
        certifications: [],
        profileLinks: { linkedin: '', github: '', portfolio: '' },
        achievements: [],
        awards: [],
      },
    };
  }
};

module.exports = {
  parseResume,
  COMMON_SKILLS_DATABASE,
};
