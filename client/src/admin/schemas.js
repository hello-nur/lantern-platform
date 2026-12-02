// What the admin panel can edit, and how each form looks.
// Field types: text · textarea · list (one item per line) · bool · image · icon

export const RESOURCES = {
  sections: {
    title: 'Sections & menu',
    intro: 'The items the lantern hangs over. Rename them, rewrite their headings, reorder or hide them.',
    singular: 'section',
    canCreate: false,
    visibleField: 'enabled',
    row: (x) => ({ title: x.label, sub: x.heading || '—', meta: x.key, icon: x.icon }),
    fields: [
      { name: 'label', label: 'Menu label', required: true },
      { name: 'icon', label: 'Icon', type: 'icon' },
      { name: 'heading', label: 'Section heading', hint: 'Big title above the section. Leave empty to use the label.' },
      { name: 'intro', label: 'Intro line', type: 'textarea', rows: 2 },
      { name: 'enabled', label: 'Show this section', type: 'bool' },
    ],
  },
  experiences: {
    title: 'Experience',
    intro: 'Your work history, newest first.',
    singular: 'role',
    row: (x) => ({ title: `${x.role} · ${x.company}`, sub: `${x.startDate} – ${x.current ? 'Present' : x.endDate || ''}`, badge: x.current ? 'Current' : '' }),
    fields: [
      { name: 'role', label: 'Role', required: true, half: true },
      { name: 'company', label: 'Company', required: true, half: true },
      { name: 'location', label: 'Location', half: true },
      { name: 'workMode', label: 'Work mode', placeholder: 'Remote / On-site / Hybrid', half: true },
      { name: 'startDate', label: 'Start', placeholder: 'Feb 2026', required: true, half: true },
      { name: 'endDate', label: 'End', placeholder: 'Jul 2024', half: true },
      { name: 'current', label: 'I work here now', type: 'bool' },
      { name: 'highlights', label: 'Highlights', type: 'list', hint: 'One per line.' },
      { name: 'tech', label: 'Tech tags', type: 'list', rows: 3, hint: 'One per line.' },
      { name: 'visible', label: 'Show on site', type: 'bool' },
    ],
    defaults: { visible: true },
  },
  projects: {
    title: 'Projects',
    intro: 'Featured projects take the full width of the grid.',
    singular: 'project',
    row: (x) => ({ title: x.title, sub: x.summary || '', badge: x.featured ? 'Featured' : x.status || '' , image: x.image }),
    fields: [
      { name: 'title', label: 'Title', required: true, half: true },
      { name: 'status', label: 'Status', placeholder: 'Shipped / In progress', half: true },
      { name: 'summary', label: 'One-line summary' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4 },
      { name: 'tech', label: 'Tech tags', type: 'list', rows: 3, hint: 'One per line.' },
      { name: 'liveUrl', label: 'Live URL', placeholder: 'https://', half: true },
      { name: 'repoUrl', label: 'Code URL', placeholder: 'https://github.com/…', half: true },
      { name: 'image', label: 'Cover image', type: 'image' },
      { name: 'featured', label: 'Featured (full width)', type: 'bool' },
      { name: 'visible', label: 'Show on site', type: 'bool' },
    ],
    defaults: { visible: true },
  },
  skills: {
    title: 'Skills',
    intro: 'Groups of tools. Highlighted groups are set larger.',
    singular: 'skill group',
    row: (x) => ({ title: x.name, sub: (x.items || []).join(' · '), badge: x.highlight ? 'Highlighted' : '' }),
    fields: [
      { name: 'name', label: 'Group name', required: true },
      { name: 'items', label: 'Skills', type: 'list', hint: 'One per line.' },
      { name: 'highlight', label: 'Highlight this group', type: 'bool' },
      { name: 'visible', label: 'Show on site', type: 'bool' },
    ],
    defaults: { visible: true },
  },
  services: {
    title: 'What I do',
    intro: 'Services, numbered I, II, III on the site.',
    singular: 'service',
    row: (x) => ({ title: x.title, sub: x.description || '' }),
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'description', label: 'Short description' },
      { name: 'visible', label: 'Show on site', type: 'bool' },
    ],
    defaults: { visible: true },
  },
  education: {
    title: 'Education',
    singular: 'degree',
    row: (x) => ({ title: x.degree, sub: `${x.institution} · ${[x.startYear, x.endYear].filter(Boolean).join('–')}` }),
    fields: [
      { name: 'degree', label: 'Degree', required: true },
      { name: 'institution', label: 'Institution', required: true },
      { name: 'startYear', label: 'Start year', half: true },
      { name: 'endYear', label: 'End year', half: true },
      { name: 'note', label: 'Note', type: 'textarea', rows: 2 },
      { name: 'visible', label: 'Show on site', type: 'bool' },
    ],
    defaults: { visible: true },
  },
  learning: {
    title: 'Currently learning',
    singular: 'topic',
    row: (x) => ({ title: x.title, sub: x.description || '' }),
    fields: [
      { name: 'title', label: 'Topic', required: true },
      { name: 'description', label: 'Short description' },
      { name: 'visible', label: 'Show on site', type: 'bool' },
    ],
    defaults: { visible: true },
  },
};

export const SETTINGS_GROUPS = [
  {
    title: 'Identity',
    fields: [
      { name: 'name', label: 'Full name', half: true },
      { name: 'monogram', label: 'Monogram', hint: 'Two letters for the seal and brand mark.', half: true },
      { name: 'role', label: 'Role', half: true },
      { name: 'tagline', label: 'Tagline', hint: 'Separate parts with ·', half: true },
      { name: 'availability', label: 'Availability line', half: true },
      { name: 'yearsExperience', label: 'Years of experience', placeholder: '7+', half: true },
      { name: 'avatar', label: 'Portrait (shown inside the seal)', type: 'image' },
    ],
  },
  {
    title: 'Hero',
    fields: [
      { name: 'heroIntro', label: 'Intro paragraph', type: 'textarea', rows: 3 },
      { name: 'heroQuote', label: 'Quote', hint: 'A short line shown under the hero.' },
    ],
  },
  {
    title: 'About',
    fields: [{ name: 'about', label: 'About text', type: 'textarea', rows: 7, hint: 'Leave a blank line between paragraphs.' }],
  },
  {
    title: 'Contact',
    fields: [
      { name: 'email', label: 'Email', half: true },
      { name: 'phone', label: 'Phone', half: true },
      { name: 'location', label: 'Location' },
      { name: 'contactIntro', label: 'Contact intro', type: 'textarea', rows: 2 },
    ],
  },
  {
    title: 'Personal details',
    fields: [
      { name: 'nationality', label: 'Nationality', half: true },
      { name: 'dateOfBirth', label: 'Date of birth', placeholder: '7 March 1996', half: true },
      { name: 'maritalStatus', label: 'Marital status', half: true },
    ],
    note: 'Shown in the About card. Leave a field empty to hide it from the site.',
  },
  {
    title: 'Links & résumé',
    fields: [
      { name: 'github', label: 'GitHub URL', half: true },
      { name: 'linkedin', label: 'LinkedIn URL', half: true },
      { name: 'website', label: 'Website URL', half: true },
      { name: 'resumeUrl', label: 'Résumé (PDF)', type: 'file', half: true },
    ],
  },
  {
    title: 'Buttons & labels',
    note: 'Wording used around the site. Leave a field empty to use the default shown in grey.',
    fields: [
      { name: 'ctaPrimary', label: 'Main button', placeholder: 'See my work', half: true },
      { name: 'ctaSecondary', label: 'Second button', placeholder: 'Write to me', half: true },
      { name: 'resumeLabel', label: 'Résumé link', placeholder: 'Résumé', half: true },
      { name: 'sealText', label: 'Text around your photo', placeholder: 'Software Engineer · Full-Stack · Microservices · Cloud', half: true },
      { name: 'statYearsLabel', label: 'Stat 1 label', placeholder: 'Years building', half: true },
      { name: 'statTeams', label: 'Stat 2 number', placeholder: 'Auto: number of roles', half: true },
      { name: 'statTeamsLabel', label: 'Stat 2 label', placeholder: 'Teams', half: true },
      { name: 'statProjects', label: 'Stat 3 number', placeholder: 'Auto: number of projects', half: true },
      { name: 'statProjectsLabel', label: 'Stat 3 label', placeholder: 'Projects', half: true },
      { name: 'aboutCardTitle', label: 'About card title', placeholder: 'Particulars', half: true },
      { name: 'contactGreeting', label: 'Contact form greeting', placeholder: 'Dear Nur,', half: true },
      { name: 'contactButton', label: 'Contact button', placeholder: 'Seal & send', half: true },
      { name: 'contactSuccess', label: 'Message after sending', placeholder: 'Your letter is on its way. I will reply soon.' },
      { name: 'sidebarNote', label: 'Sidebar footer line', placeholder: 'Mohammadpur, Dhaka 1207' },
    ],
  },
  {
    title: 'Search & footer',
    fields: [
      { name: 'siteTitle', label: 'Browser tab title' },
      { name: 'metaDescription', label: 'Search description', type: 'textarea', rows: 2 },
      { name: 'footerNote', label: 'Footer note' },
    ],
  },
];
