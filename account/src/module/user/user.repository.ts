import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository, SelectQueryBuilder } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { CheckExistUserParams, SearchUserParams } from './user.types';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async createUser<T extends DeepPartial<UserEntity>>(entity: T): Promise<UserEntity> {
    return this.userRepository.save(entity);
  }

  async findByUserId(userId: string): Promise<UserEntity | null> {
    return this.userRepository.findOneBy({ userId });
  }

  async findByLogin(login: string): Promise<UserEntity | null> {
    return this.userRepository.findOneBy({ login });
  }

  async findAndCount(params: SearchUserParams): Promise<{ items: UserEntity[]; total: number }> {
    const [items, total] = await this.qb(params).getManyAndCount();
    return { items, total };
  }

  async updateUser(params: DeepPartial<UserEntity>): Promise<void> {
    await this.userRepository.update({ userId: params.userId }, params);
  }

  async deleteUser(id: string): Promise<void> {
    await this.userRepository.delete({ userId: id });
  }

  async checkExistUser(params: CheckExistUserParams, alias = 'user'): Promise<boolean> {
    const query = this.userRepository.createQueryBuilder(alias);
    query.where('user.login = :login', { login: params.login });
    query.orWhere('user.phone = :phone', { phone: params.phone });
    const result = await query.getOne();
    return !!result;
  }

  qb(params: SearchUserParams = {}, alias = 'user'): SelectQueryBuilder<UserEntity> {
    const query = this.userRepository.createQueryBuilder(alias);

    if (params?.userIds?.length) {
      query.andWhere(`${alias}.userId IN (:...userIds)`, { userIds: params.userIds });
    }

    if (params?.phones?.length) {
      query.andWhere(`${alias}.phone IN (:...phones)`, { phones: params.phones });
    }

    if (params.take) {
      query.take(params.take);
    }
    if (params.skip) {
      query.skip(params.skip);
    }

    return query;
  }
}
