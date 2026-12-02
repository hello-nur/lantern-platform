import { BadRequestException, Body, Controller, Get, Header, HttpException, HttpStatus, Post, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Education,
  Experience,
  Learning,
  Message,
  Project,
  Section,
  Service,
  Setting,
  SkillGroup,
} from '../entities';

const sent = new Map<string, number[]>();

@Controller('api')
export class PublicController {
  constructor(
    @InjectRepository(Setting) private settings: Repository<Setting>,
    @InjectRepository(Section) private sections: Repository<Section>,
    @InjectRepository(Experience) private experiences: Repository<Experience>,
    @InjectRepository(Project) private projects: Repository<Project>,
    @InjectRepository(SkillGroup) private skills: Repository<SkillGroup>,
    @InjectRepository(Service) private services: Repository<Service>,
    @InjectRepository(Education) private education: Repository<Education>,
    @InjectRepository(Learning) private learning: Repository<Learning>,
    @InjectRepository(Message) private messages: Repository<Message>,
  ) {}

  /** Everything the public site needs, in one request. */
  @Get('site')
  @Header('Cache-Control', 'no-store')
  async site() {
    const order = { sortOrder: 'ASC', id: 'ASC' } as any;
    const visible = { visible: true } as any;
    const rows = await this.settings.find();
    return {
      settings: Object.fromEntries(rows.map((r) => [r.key, r.value])),
      sections: await this.sections.find({ where: { enabled: true }, order }),
      experiences: await this.experiences.find({ where: visible, order }),
      projects: await this.projects.find({ where: visible, order }),
      skills: await this.skills.find({ where: visible, order }),
      services: await this.services.find({ where: visible, order }),
      education: await this.education.find({ where: visible, order }),
      learning: await this.learning.find({ where: visible, order }),
    };
  }

  @Post('contact')
  async contact(@Body() body: any, @Req() req: any) {
    // Honeypot field: real visitors never fill it in.
    if (body?.website) return { ok: true };
    const ip = req.ip ?? 'unknown';
    const now = Date.now();
    const recent = (sent.get(ip) ?? []).filter((t) => now - t < 60 * 60_000);
    if (recent.length >= 5) throw new HttpException('Too many messages, please try later.', HttpStatus.TOO_MANY_REQUESTS);

    const name = String(body?.name ?? '').trim().slice(0, 120);
    const email = String(body?.email ?? '').trim().slice(0, 190);
    const subject = String(body?.subject ?? '').trim().slice(0, 200);
    const text = String(body?.body ?? '').trim().slice(0, 5000);
    if (!name || !text || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Please add your name, a valid email and a message.');
    }
    recent.push(now);
    sent.set(ip, recent);
    await this.messages.save(this.messages.create({ name, email, subject, body: text }));
    return { ok: true };
  }
}
