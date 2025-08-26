import { Controller, Get, Param } from '@nestjs/common';
import { Crud } from 'src/core/base/base.decorator';
import { User } from './example.entity';
import { CreateUserDto, UpdateUserDto } from './example.dto';
import { CrudOperation } from 'src/core/base/base.types';
import { BaseController } from 'src/core/base/base.controller';
import { UserService } from './example.service';
import { ApiOperation } from '@nestjs/swagger';
import { CrudController } from 'src/core/base/base.helper';
import { BaseService } from 'src/core/base/base.service';

// Controller with selective CRUD operations
@Controller('users')
export class UserController {
  //   or just name the injection parameter as service
  public readonly service: BaseService<User>;

  constructor(public userService: UserService) {
    this.service = userService;
  }

  // Add custom endpoints
  @Get('email/:email')
  @ApiOperation({ summary: 'Find user by email' })
  async findByEmail(@Param('email') email: string): Promise<User | null> {
    return await this.userService.findByEmail(email);
  }
}

// Apply CRUD operations using the mixin
export const UserControllerWithCrud = CrudController<User>({
  entity: User,
  dto: {
    create: CreateUserDto,
    update: UpdateUserDto,
  },
  operations: [CrudOperation.CREATE, CrudOperation.READ, CrudOperation.UPDATE], // No DELETE
})(UserController);

// Alternative: Simple approach using inheritance
@Controller('users')
export class SimpleUserController extends BaseController<User> {
  constructor(private userService: UserService) {
    super(userService);
  }

  // Override delete to disable it
  async delete(): Promise<never> {
    throw new Error('Delete operation not allowed for users');
  }

  // Add custom endpoints
  @Get('email/:email')
  @ApiOperation({ summary: 'Find user by email' })
  async findByEmail(@Param('email') email: string): Promise<User | null> {
    return await this.userService.findByEmail(email);
  }
}
