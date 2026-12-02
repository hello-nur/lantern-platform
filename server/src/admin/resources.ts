import {
  Education,
  Experience,
  Learning,
  Project,
  Section,
  Service,
  SkillGroup,
} from '../entities';

type FieldType = 'string' | 'text' | 'bool' | 'int' | 'list';

export interface ResourceDef {
  entity: any;
  fields: Record<string, FieldType>;
  required: string[];
}

/**
 * Every list-type resource the admin panel can create, edit, reorder and delete.
 * Only the fields named here are ever written, so a request can't set ids or anything else.
 */
export const RESOURCES: Record<string, ResourceDef> = {
  sections: {
    entity: Section,
    fields: { label: 'string', heading: 'string', intro: 'text', icon: 'string', enabled: 'bool', sortOrder: 'int' },
    required: ['label'],
  },
  experiences: {
    entity: Experience,
    fields: {
      role: 'string', company: 'string', location: 'string', workMode: 'string',
      startDate: 'string', endDate: 'string', current: 'bool',
      highlights: 'list', tech: 'list', visible: 'bool', sortOrder: 'int',
    },
    required: ['role', 'company', 'startDate'],
  },
  projects: {
    entity: Project,
    fields: {
      title: 'string', status: 'string', summary: 'string', description: 'text', tech: 'list',
      liveUrl: 'string', repoUrl: 'string', image: 'string', featured: 'bool', visible: 'bool', sortOrder: 'int',
    },
    required: ['title'],
  },
  skills: {
    entity: SkillGroup,
    fields: { name: 'string', items: 'list', highlight: 'bool', visible: 'bool', sortOrder: 'int' },
    required: ['name'],
  },
  services: {
    entity: Service,
    fields: { title: 'string', description: 'string', visible: 'bool', sortOrder: 'int' },
    required: ['title'],
  },
  education: {
    entity: Education,
    fields: {
      degree: 'string', institution: 'string', startYear: 'string', endYear: 'string',
      note: 'text', visible: 'bool', sortOrder: 'int',
    },
    required: ['degree', 'institution'],
  },
  learning: {
    entity: Learning,
    fields: { title: 'string', description: 'string', visible: 'bool', sortOrder: 'int' },
    required: ['title'],
  },
};

export function clean(def: ResourceDef, input: any, partial: boolean) {
  const out: Record<string, any> = {};
  for (const [name, type] of Object.entries(def.fields)) {
    if (!(name in (input ?? {}))) continue;
    const v = input[name];
    switch (type) {
      case 'bool':
        out[name] = v === true || v === 'true' || v === 1 || v === '1';
        break;
      case 'int':
        out[name] = Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : 0;
        break;
      case 'list':
        out[name] = Array.isArray(v)
          ? v.map((x) => String(x).trim()).filter(Boolean)
          : String(v ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
        break;
      case 'string':
        out[name] = v == null || v === '' ? null : String(v).slice(0, 255);
        break;
      default:
        out[name] = v == null ? null : String(v);
    }
  }
  const missing = partial ? [] : def.required.filter((f) => !out[f]);
  return { data: out, missing };
}
