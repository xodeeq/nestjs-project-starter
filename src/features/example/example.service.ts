import { Injectable } from '@nestjs/common';
import { BaseService } from 'src/core/base/base.service';
import { User } from './example.entity';
import { UserRepository } from './example.repository';
import { DeepPartial } from 'typeorm';

// Custom Service extending BaseService
@Injectable()
export class UserService extends BaseService<User> {
  constructor(protected userRepository: UserRepository) {
    super(userRepository);
  }

  // Override lifecycle hooks
  protected async beforeCreate(data: DeepPartial<User>): Promise<void> {
    // Custom validation or business logic
    if (!data.email) {
      throw new Error('Email is required');
    }
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }
  }

  protected async afterCreate(entity: User): Promise<void> {
    // Send welcome email, log activity, etc.
    console.log(`New user created: ${entity.name}`);
  }

  // Add custom methods
  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findByEmail(email);
  }
}
