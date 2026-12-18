
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../core/users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokens> {
    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.usersService.createWithPassword(
      dto.name,
      dto.email,
      passwordHash,
    );

    return this.generateTokens(user._id.toString(), user.email);
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.usersService.findByEmailWithPassword(
      dto.email,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.generateTokens(user._id.toString(), user.email);
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload: {
      sub: string;
      email: string;
      tokenType: string;
    };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findByIdWithRefreshTokenHash(
      payload.sub,
    );

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh session not found');
    }

    const tokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash,
    );

    if (!tokenMatches) {
      throw new UnauthorizedException('Refresh token has already been used');
    }

    return this.generateTokens(user._id.toString(), user.email);
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        tokenType: string;
      }>(refreshToken, {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
      });

      if (payload.tokenType !== 'refresh') {
        return;
      }

      const user = await this.usersService.findByIdWithRefreshTokenHash(
        payload.sub,
      );

      if (!user || !user.refreshTokenHash) {
        return;
      }

      const tokenMatches = await bcrypt.compare(
        refreshToken,
        user.refreshTokenHash,
      );

      if (tokenMatches) {
        await this.usersService.updateRefreshTokenHash(
          payload.sub,
          null,
        );
      }
    } catch {
      // Invalid or expired tokens are cleared during logout.
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
  ): Promise<AuthTokens> {
    const payload = {
      sub: userId,
      email,
    };

    const accessToken = await this.jwtService.signAsync(
  { ...payload, tokenType: 'access' },
  {
    secret: this.configService.getOrThrow<string>(
      'JWT_ACCESS_SECRET',
    ),
    expiresIn: '15m',
  },
);
    const refreshToken = await this.jwtService.signAsync(
      { ...payload, tokenType: 'refresh' },
      {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
        expiresIn: '7d',
      },
    );

    const refreshTokenHash = await bcrypt.hash(refreshToken, 12);

    await this.usersService.updateRefreshTokenHash(
      userId,
      refreshTokenHash,
    );

    return {
      accessToken,
      refreshToken,
    };
  }
}
