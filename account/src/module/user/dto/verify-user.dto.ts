import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class VerifyUserDto {
  @ApiProperty({ description: 'Логин пользователя', example: 'ivan' })
  @IsString()
  login: string;

  @ApiProperty({ description: 'Пароль пользователя', example: 'secret123' })
  @IsString()
  password: string;
}