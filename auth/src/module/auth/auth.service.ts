import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const accountUrl = this.config.get<string>('ACCOUNT_URL', 'http://localhost:9000/api/account');

    let response;
    try {
      response = await fetch(`${accountUrl}/user/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: dto.login, password: dto.password }),
      });
    } catch {
      throw new UnauthorizedException('Сервис Account недоступен');
    }

    if (!response.ok) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const user = await response.json();

    const accessToken = await this.jwtService.signAsync({
      sub: user.userId,
      login: user.login,
      email: user.email,
    });

    return {
      accessToken,
      user,
    };
  }
}
