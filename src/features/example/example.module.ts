// Module setup
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './example.entity';
import { UserRepository } from './example.repository';
import { UserService } from './example.service';
import { UserController } from './example.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserRepository, UserService],
  controllers: [UserController],
  exports: [UserService],
})
export class ExampleModule {}
