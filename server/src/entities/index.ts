import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** Key/value store for every site-wide setting (name, about, contact, SEO, theme). */
@Entity('settings')
export class Setting {
  @PrimaryColumn({ length: 100 })
  key: string;

  @Column({ type: 'longtext', nullable: true })
  value: string | null;
}

@Entity('admins')
export class Admin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 190, unique: true })
  email: string;

  @Column({ length: 120, default: 'Admin' })
  name: string;

  @Column({ length: 255 })
  passwordHash: string;

  @CreateDateColumn()
  createdAt: Date;
}

/** The items the lantern hangs over: label, icon, visibility and order. */
@Entity('sections')
export class Section {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  key: string;

  @Column({ length: 80 })
  label: string;

  @Column({ length: 160, nullable: true })
  heading: string;

  @Column({ type: 'text', nullable: true })
  intro: string;

  @Column({ length: 40, default: 'dot' })
  icon: string;

  @Column({ default: true })
  enabled: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('experiences')
export class Experience {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 160 })
  role: string;

  @Column({ length: 160 })
  company: string;

  @Column({ length: 160, nullable: true })
  location: string;

  @Column({ length: 60, nullable: true })
  workMode: string;

  @Column({ length: 40 })
  startDate: string;

  @Column({ length: 40, nullable: true })
  endDate: string;

  @Column({ default: false })
  current: boolean;

  @Column({ type: 'simple-json', nullable: true })
  highlights: string[];

  @Column({ type: 'simple-json', nullable: true })
  tech: string[];

  @Column({ default: true })
  visible: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 160 })
  title: string;

  @Column({ length: 60, nullable: true })
  status: string;

  @Column({ length: 255, nullable: true })
  summary: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'simple-json', nullable: true })
  tech: string[];

  @Column({ length: 255, nullable: true })
  liveUrl: string;

  @Column({ length: 255, nullable: true })
  repoUrl: string;

  @Column({ length: 255, nullable: true })
  image: string;

  @Column({ default: false })
  featured: boolean;

  @Column({ default: true })
  visible: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('skill_groups')
export class SkillGroup {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  name: string;

  @Column({ type: 'simple-json', nullable: true })
  items: string[];

  @Column({ default: false })
  highlight: boolean;

  @Column({ default: true })
  visible: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 160 })
  title: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ default: true })
  visible: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('education')
export class Education {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  degree: string;

  @Column({ length: 200 })
  institution: string;

  @Column({ length: 40, nullable: true })
  startYear: string;

  @Column({ length: 40, nullable: true })
  endYear: string;

  @Column({ type: 'text', nullable: true })
  note: string;

  @Column({ default: true })
  visible: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('learning')
export class Learning {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 160 })
  title: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ default: true })
  visible: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  name: string;

  @Column({ length: 190 })
  email: string;

  @Column({ length: 200, nullable: true })
  subject: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

export const ENTITIES = [
  Setting,
  Admin,
  Section,
  Experience,
  Project,
  SkillGroup,
  Service,
  Education,
  Learning,
  Message,
];
