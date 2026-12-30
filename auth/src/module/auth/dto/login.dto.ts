import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'ivan', description: 'Логин пользователя' })
  @IsString()
  login: string;

  @ApiProperty({ example: 'secret123', description: 'Пароль пользователя' })
  @IsString()
  password: string;
}
