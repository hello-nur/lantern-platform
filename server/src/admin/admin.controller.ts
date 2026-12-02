import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { DataSource, Repository } from 'typeorm';
import { AdminGuard } from '../auth/auth';
import { Message, Setting } from '../entities';
import { clean, RESOURCES } from './resources';

export const UPLOAD_DIR = process.env.UPLOAD_DIR || join(__dirname, '..', '..', 'uploads');
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.pdf'];

@Controller('api/admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private ds: DataSource,
    @InjectRepository(Setting) private settings: Repository<Setting>,
    @InjectRepository(Message) private messages: Repository<Message>,
  ) {}

  // ---------- dashboard ----------
  @Get('stats')
  async stats() {
    const count = (name: string) => this.ds.getRepository(RESOURCES[name].entity).count();
    return {
      experiences: await count('experiences'),
      projects: await count('projects'),
      skills: await count('skills'),
      services: await count('services'),
      messages: await this.messages.count(),
      unread: await this.messages.count({ where: { isRead: false } }),
      latest: await this.messages.find({ order: { createdAt: 'DESC' }, take: 5 }),
    };
  }

  // ---------- settings ----------
  @Get('settings')
  async getSettings() {
    const rows = await this.settings.find();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  @Put('settings')
  async saveSettings(@Body() body: Record<string, any>) {
    const rows = Object.entries(body ?? {})
      .filter(([k]) => /^[a-zA-Z0-9_.]{1,100}$/.test(k))
      .map(([key, value]) => ({ key, value: value == null ? null : typeof value === 'string' ? value : JSON.stringify(value) }));
    await this.settings.save(rows);
    return this.getSettings();
  }

  // ---------- messages ----------
  @Get('messages')
  listMessages() {
    return this.messages.find({ order: { createdAt: 'DESC' } });
  }

  @Put('messages/:id')
  async markMessage(@Param('id', ParseIntPipe) id: number, @Body() body: { isRead?: boolean }) {
    await this.messages.update(id, { isRead: !!body.isRead });
    return this.messages.findOneBy({ id });
  }

  @Delete('messages/:id')
  async deleteMessage(@Param('id', ParseIntPipe) id: number) {
    await this.messages.delete(id);
    return { ok: true };
  }

  // ---------- uploads ----------
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 8 * 1024 * 1024 },
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) =>
          cb(null, `${Date.now()}-${randomBytes(4).toString('hex')}${extname(file.originalname).toLowerCase()}`),
      }),
      fileFilter: (_req, file, cb) =>
        cb(null, IMAGE_EXT.includes(extname(file.originalname).toLowerCase())),
    }),
  )
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Upload an image (png, jpg, webp, gif) or a PDF up to 8 MB');
    return { url: `/uploads/${file.filename}` };
  }

  // ---------- generic list resources ----------
  private def(resource: string) {
    const def = RESOURCES[resource];
    if (!def) throw new NotFoundException(`Unknown resource "${resource}"`);
    return { def, repo: this.ds.getRepository(def.entity) };
  }

  @Get(':resource')
  list(@Param('resource') resource: string) {
    const { repo } = this.def(resource);
    return repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } as any });
  }

  @Post(':resource')
  async create(@Param('resource') resource: string, @Body() body: any) {
    const { def, repo } = this.def(resource);
    const { data, missing } = clean(def, body, false);
    if (missing.length) throw new BadRequestException(`Please fill in: ${missing.join(', ')}`);
    if (resource === 'sections') throw new BadRequestException('Sections are fixed; edit or hide them instead');
    if (data.sortOrder === undefined) data.sortOrder = (await repo.count()) + 1;
    return repo.save(repo.create(data));
  }

  @Put(':resource/reorder')
  async reorder(@Param('resource') resource: string, @Body() body: { ids: number[] }) {
    const { repo } = this.def(resource);
    const ids = Array.isArray(body?.ids) ? body.ids.map(Number) : [];
    await Promise.all(ids.map((id, i) => repo.update(id, { sortOrder: i + 1 } as any)));
    return this.list(resource);
  }

  @Put(':resource/:id')
  async update(@Param('resource') resource: string, @Param('id', ParseIntPipe) id: number, @Body() body: any) {
    const { def, repo } = this.def(resource);
    const row = await repo.findOneBy({ id } as any);
    if (!row) throw new NotFoundException();
    const { data } = clean(def, body, true);
    for (const f of def.required) {
      if (f in data && !data[f]) throw new BadRequestException(`${f} can't be empty`);
    }
    Object.assign(row, data);
    return repo.save(row);
  }

  @Delete(':resource/:id')
  async remove(@Param('resource') resource: string, @Param('id', ParseIntPipe) id: number) {
    if (resource === 'sections') throw new BadRequestException('Sections are fixed; hide them instead');
    const { repo } = this.def(resource);
    await repo.delete(id);
    return { ok: true };
  }
}
