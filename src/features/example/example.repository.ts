import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/core/base/base.repository';
import { User } from './example.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Custom Repository extending BaseRepository
@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(
    @InjectRepository(User)
    repository: Repository<User>,
  ) {
    super(repository);
  }

  // Override search conditions for User-specific search
  protected addSearchConditions(queryBuilder: any, search: string): void {
    queryBuilder.andWhere(
      '(entity.name ILIKE :search OR entity.email ILIKE :search)',
      { search: `%${search}%` },
    );
  }

  // Add custom methods specific to User
  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOne({ where: { email } });
  }
}
