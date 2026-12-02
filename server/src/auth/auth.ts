import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Get,
  HttpException,
  HttpStatus,
  Injectable,
  Put,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Admin } from '../entities';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private jwt: JwtService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const header: string = req.headers['authorization'] ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new UnauthorizedException();
    try {
      req.admin = this.jwt.verify(token);
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}

/** Small in-memory brake on password guessing: 8 failed tries per IP per 15 minutes. */
const attempts = new Map<string, { count: number; until: number }>();

@Controller('api/auth')
export class AuthController {
  constructor(
    private jwt: JwtService,
    @InjectRepository(Admin) private admins: Repository<Admin>,
  ) {}

  @Post('login')
  async login(@Body() body: { email?: string; password?: string }, @Req() req: any) {
    const ip = req.ip ?? 'unknown';
    const a = attempts.get(ip);
    if (a && a.count >= 8 && a.until > Date.now()) {
      throw new HttpException('Too many attempts. Try again in a few minutes.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const admin = await this.admins.findOne({ where: { email: String(body.email ?? '').toLowerCase().trim() } });
    const ok = admin && (await bcrypt.compare(String(body.password ?? ''), admin.passwordHash));
    if (!ok) {
      const cur = a && a.until > Date.now() ? a : { count: 0, until: Date.now() + 15 * 60_000 };
      cur.count++;
      attempts.set(ip, cur);
      throw new UnauthorizedException('Wrong email or password');
    }
    attempts.delete(ip);
    const token = this.jwt.sign({ sub: admin!.id, email: admin!.email });
    return { token, admin: { id: admin!.id, email: admin!.email, name: admin!.name } };
  }

  @Get('me')
  @UseGuards(AdminGuard)
  async me(@Req() req: any) {
    const admin = await this.admins.findOne({ where: { id: req.admin.sub } });
    if (!admin) throw new UnauthorizedException();
    return { id: admin.id, email: admin.email, name: admin.name };
  }

  @Put('account')
  @UseGuards(AdminGuard)
  async account(
    @Req() req: any,
    @Body() body: { name?: string; email?: string; currentPassword?: string; newPassword?: string },
  ) {
    const admin = await this.admins.findOne({ where: { id: req.admin.sub } });
    if (!admin) throw new UnauthorizedException();
    if (!(await bcrypt.compare(String(body.currentPassword ?? ''), admin.passwordHash))) {
      throw new BadRequestException('Current password is not correct');
    }
    if (body.name) admin.name = String(body.name).slice(0, 120);
    if (body.email) admin.email = String(body.email).toLowerCase().trim();
    if (body.newPassword) {
      if (String(body.newPassword).length < 8) throw new BadRequestException('New password needs at least 8 characters');
      admin.passwordHash = await bcrypt.hash(String(body.newPassword), 10);
    }
    await this.admins.save(admin);
    return { id: admin.id, email: admin.email, name: admin.name };
  }
}
