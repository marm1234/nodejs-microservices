import * as crypto from 'node:crypto';
import * as argon from 'argon2';
import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './user.repository';
import { UserEntity } from './entities/user.entity';
import { SearchUserParams } from './user.types';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async create(createUserDto: CreateUserDto): Promise<void> {
    const exists = await this.userRepository.checkExistUser({
      login: createUserDto.login,
      phone: createUserDto.phone,
    });
    if (exists) {
      throw new ConflictException('Пользователь с таким login или phone уже существует');
    }

    const salt = crypto.randomBytes(32);
    const hash = await argon.hash(createUserDto.password, { salt });

    await this.userRepository.createUser({
      ...createUserDto,
      passwordHash: hash,
      passwordSalt: salt.toString('hex'),
    });
  }

  async findAll(params: SearchUserParams = {}): Promise<{ items: UserEntity[]; total: number }> {
    return this.userRepository.findAndCount(params);
  }

  async findOne(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findByUserId(id);
    if (!user) {
      throw new NotFoundException(`Пользователь с id=${id} не найден`);
    }
    return user;
  }

  async verifyCredentials(login: string, password: string): Promise<UserEntity> {
    const user = await this.userRepository.findByLogin(login);
    if (!user) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const isValid = await argon.verify(user.passwordHash, password);
    if (!isValid) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<void> {
    await this.findOne(id);
    const payload: Partial<UserEntity> = { userId: id };

    if (updateUserDto.login) payload.login = updateUserDto.login;
    if (updateUserDto.phone) payload.phone = updateUserDto.phone;
    if (updateUserDto.firstName) payload.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) payload.lastName = updateUserDto.lastName;
    if (updateUserDto.middleName) payload.middleName = updateUserDto.middleName;
    if (updateUserDto.email) payload.email = updateUserDto.email;

    if (updateUserDto.password) {
      const salt = crypto.randomBytes(32);
      payload.passwordHash = await argon.hash(updateUserDto.password, { salt });
      payload.passwordSalt = salt.toString('hex');
    }

    await this.userRepository.updateUser(payload);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.userRepository.deleteUser(id);
  }
}