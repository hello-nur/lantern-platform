/**
 * Fills the database with the content of Md. Nur Alam's CV and creates the first admin.
 * Safe to run again: it only adds what is missing. Use `npm run seed -- --fresh` to wipe content first.
 */
import 'reflect-metadata';
import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { dbOptions } from './app.module';
import {
  Admin,
  Education,
  Experience,
  Learning,
  Project,
  Section,
  Service,
  Setting,
  SkillGroup,
} from './entities';

config({ path: join(__dirname, '..', '.env') });

const settings: Record<string, string> = {
  siteTitle: 'Md. Nur Alam: Software Engineer',
  metaDescription:
    'Md. Nur Alam is a software engineer in Dhaka with 7+ years building web apps, APIs and microservices for banking, SaaS and public health.',
  name: 'Md. Nur Alam',
  monogram: 'NA',
  role: 'Software Engineer',
  tagline: 'Full-Stack · Microservices · Cloud',
  heroIntro:
    'I build web apps, APIs and microservices for banking, SaaS and public health: from the database schema to the last pixel of the interface.',
  heroQuote: 'Start with the problem. Choose the right tools.',
  availability: 'Open to remote and on-site roles',
  yearsExperience: '7+',
  about:
    "Software engineer with 7+ years of experience building web apps, APIs and microservices for banking, SaaS and public health. I'm not tied to one language or framework. I start with the problem, choose the right tools, and pick up a new stack quickly.\n\nMost of my recent work is in Node.js, NestJS, Laravel, React and Vue, deployed with Docker on AWS and Azure.",
  email: 'nurbd830@gmail.com',
  phone: '+880 1628-405001',
  location: 'Mohammadpur, Dhaka 1207',
  linkedin: 'https://linkedin.com/in/nuralam-bd',
  github: 'https://github.com/furiousnur',
  website: 'https://nurofficial.live',
  avatar: '/avatar.jpg',
  resumeUrl: '/Md_Nur_Alam_CV.pdf',
  nationality: 'Bangladeshi',
  dateOfBirth: '7 March 1996',
  maritalStatus: 'Married',
  footerNote: 'Hand-built with NestJS, React and MySQL.',
  contactIntro: 'Have a project, a role or a hard problem? Write to me. I read every message.',
};

const sections: Partial<Section>[] = [
  { key: 'home', label: 'Overview', icon: 'grid', heading: '', intro: '' },
  { key: 'about', label: 'About', icon: 'user', heading: 'A little about me', intro: '' },
  { key: 'experience', label: 'Experience', icon: 'briefcase', heading: 'Where I have worked', intro: 'Seven years, five teams, one habit: ship work that lasts.' },
  { key: 'projects', label: 'Projects', icon: 'box', heading: 'Selected work', intro: 'A few things I have built and am building.' },
  { key: 'skills', label: 'Skills', icon: 'tools', heading: 'Tools of the trade', intro: "Any stack, any language. These are the ones I've shipped with most." },
  { key: 'services', label: 'What I do', icon: 'spark', heading: 'What I can do for you', intro: '' },
  { key: 'education', label: 'Education', icon: 'book', heading: 'Education', intro: '' },
  { key: 'learning', label: 'Learning', icon: 'compass', heading: 'Currently learning', intro: 'The lamp stays lit after hours.' },
  { key: 'contact', label: 'Contact', icon: 'mail', heading: 'Send a letter', intro: '' },
];

const experiences: Partial<Experience>[] = [
  {
    role: 'Programmer', company: 'icddr,b', location: 'Mohakhali, Dhaka', workMode: 'On-site',
    startDate: 'Feb 2026', endDate: '', current: true,
    highlights: [
      'Build backend services and APIs for public health software.',
      'Work with Laravel and Vue.js across several internal teams.',
      'Own the staff attendance system end to end, from planning to release.',
    ],
    tech: ['Laravel', 'Vue.js', 'MySQL'],
  },
  {
    role: 'Sr. Software Engineer', company: 'Amharc Tech', location: 'Dublin, Ireland', workMode: 'Remote',
    startDate: 'Aug 2024', endDate: 'Feb 2026',
    highlights: [
      'Built NestJS services in a fully microservice-based system.',
      'Delivered client projects with a Laravel backend and React.js frontend.',
      'Built Service SaaS, an admin app for service businesses.',
    ],
    tech: ['NestJS', 'Microservices', 'Laravel', 'React'],
  },
  {
    role: 'Software Engineer', company: 'Veefin Solutions', location: 'Dhaka', workMode: '',
    startDate: 'Mar 2022', endDate: 'Jul 2024',
    highlights: [
      'Helped build Veefin SCF, used by several banks in Bangladesh.',
      'Built digital lending features as NestJS microservices.',
      'Sped up apps with SQL tuning, caching and refactoring.',
    ],
    tech: ['NestJS', 'Microservices', 'SQL'],
  },
  {
    role: 'Software Engineer', company: 'VISER X', location: 'Dhaka', workMode: '',
    startDate: 'Nov 2020', endDate: 'Feb 2022',
    highlights: [
      'Built web apps and REST APIs with Laravel, Vue.js and MySQL/MariaDB.',
      'Integrated Stripe, PayPal, bKash and Google sign-in.',
    ],
    tech: ['Laravel', 'Vue.js', 'Payments'],
  },
  {
    role: 'Software Engineer', company: 'Perky Rabbit', location: 'Dhaka', workMode: '',
    startDate: 'Sep 2019', endDate: 'Nov 2020',
    highlights: ['Joined as an intern; built Laravel and Vue.js modules.'],
    tech: ['Laravel', 'Vue.js'],
  },
];

const projects: Partial<Project>[] = [
  {
    title: 'Attendance System', status: 'In progress', featured: true,
    summary: 'Staff attendance tracking at icddr,b, built with Laravel and Vue.js.',
    description: 'I own this system end to end, from planning to release.',
    tech: ['Laravel', 'Vue.js', 'MySQL'],
  },
  {
    title: 'Service SaaS', status: '',
    summary: 'Admin platform for service businesses, built at Amharc Tech.',
    description: 'Runs the whole business in one place: attendance, employees and products. The company delivers engineering services across Europe, online and on-site, and every engineer has a profile that the company manages through the platform.',
    tech: [],
  },
  {
    title: 'Visa Country Matching', status: '',
    summary: 'Matches a user\'s profile with the countries that suit it.',
    description: 'Users fill in their profile once. When they search, the system compares that profile with each country\'s requirements and lists the countries that fit them, so they get the right list straight away and save time.',
    tech: ['Laravel', 'Vue.js', 'MySQL'],
  },
  {
    title: 'Veefin SCF', status: 'In use by banks',
    summary: 'Supply chain finance platform used by several banks in Bangladesh.',
    description: 'Built digital lending features as NestJS microservices, and sped things up with SQL tuning and caching.',
    tech: ['NestJS', 'Microservices', 'SQL'],
  },
];

const skills: Partial<SkillGroup>[] = [
  { name: 'Languages', items: ['TypeScript', 'JavaScript', 'PHP'], highlight: true },
  { name: 'Frameworks', items: ['NestJS', 'Node.js', 'Laravel', 'React', 'Vue.js'], highlight: true },
  { name: 'Data', items: ['SQL', 'PostgreSQL', 'MySQL', 'MariaDB'] },
  { name: 'Cloud & DevOps', items: ['AWS', 'Azure', 'Docker', 'Linux', 'GitHub Actions', 'GitLab CI', 'Jenkins'] },
  { name: 'Tools', items: ['Git', 'Jira', 'Swagger', 'Postman', 'SonarQube', 'JWT / OAuth2'] },
];

const services: Partial<Service>[] = [
  { title: 'Full-stack web apps', description: 'From database to UI.' },
  { title: 'Microservices & system design', description: 'Scalable, easy-to-maintain services.' },
  { title: 'API design & integrations', description: 'REST, GraphQL, payments, OAuth.' },
  { title: 'Database design & tuning', description: 'Schemas, indexes, slow queries.' },
  { title: 'Cloud, Docker & CI/CD', description: 'Build, ship and run in production.' },
];

const education: Partial<Education>[] = [
  { degree: 'B.Sc. in Software Engineering', institution: 'Daffodil International University', startYear: '2014', endYear: '2018' },
];

const learning: Partial<Learning>[] = [
  { title: 'System Design', description: 'Scaling, caching, queues and the trade-offs behind them.' },
  { title: 'Software Architecture', description: 'Domain-driven design, event-driven systems, CQRS, sagas.' },
  { title: 'Database Internals', description: 'Indexing, query plans, transactions, replication, sharding.' },
  { title: 'AI Engineering & AWS', description: 'LLM APIs, RAG, pgvector; AWS Solutions Architect prep.' },
];

async function run() {
  const ds = new DataSource({ ...dbOptions(), synchronize: true });
  await ds.initialize();
  const fresh = process.argv.includes('--fresh');

  const fill = async <T>(entity: any, rows: Partial<T>[]) => {
    const repo = ds.getRepository(entity);
    if (fresh) await repo.clear();
    if ((await repo.count()) > 0) return;
    await repo.save(rows.map((r, i) => repo.create({ visible: true, sortOrder: i + 1, ...r } as any)));
  };

  const settingRepo = ds.getRepository(Setting);
  for (const [key, value] of Object.entries(settings)) {
    if (fresh || !(await settingRepo.findOneBy({ key }))) await settingRepo.save({ key, value });
  }

  const sectionRepo = ds.getRepository(Section);
  for (const [i, s] of sections.entries()) {
    if (!(await sectionRepo.findOneBy({ key: s.key! }))) {
      await sectionRepo.save(sectionRepo.create({ enabled: true, sortOrder: i + 1, ...s }));
    }
  }

  await fill(Experience, experiences);
  await fill(Project, projects);
  await fill(SkillGroup, skills);
  await fill(Service, services);
  await fill(Education, education);
  await fill(Learning, learning);

  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const adminRepo = ds.getRepository(Admin);
  if (!(await adminRepo.findOneBy({ email }))) {
    const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    await adminRepo.save({ email, name: settings.name, passwordHash: await bcrypt.hash(password, 10) });
    console.log(`Admin created: ${email}`);
  }

  await ds.destroy();
  console.log('Seed complete.');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
