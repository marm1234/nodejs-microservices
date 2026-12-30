import * as crypto from 'node:crypto';
import * as argon from 'argon2';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './user.repository';
import { UserEntity } from './entities/user.entity';
import { SearchUserParams } from './user.types';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async create(createUserDto: CreateUserDto): Promise<void> {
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

  async update(id: string, updateUserDto: UpdateUserDto): Promise<void> {
    await this.findOne(id);
    await this.userRepository.updateUser({ userId: id, ...updateUserDto });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.userRepository.deleteUser(id);
  }
}
