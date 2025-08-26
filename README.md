# NestJS Advanced CRUD Framework

A comprehensive, type-safe CRUD framework for NestJS applications with built-in validation, permissions, and advanced patterns. This framework eliminates code duplication while providing maximum flexibility and maintainability.

## 🚀 Features

- **Type-Safe Generics**: Full TypeScript support with generic base classes
- **Flexible Operations**: Choose exactly which CRUD operations to expose per entity
- **Built-in Validation**: Integration with `class-validator` and `class-transformer`
- **Advanced Permissions**: Role-based access control with resource ownership
- **Lifecycle Hooks**: Customizable before/after hooks for business logic
- **Query Features**: Built-in pagination, filtering, sorting, and search
- **Multiple Patterns**: Support for inheritance, mixins, and factory patterns
- **Audit Trail**: Built-in support for audit logging
- **API Documentation**: Automatic Swagger/OpenAPI documentation

## 📦 Installation

```bash
# Required dependencies
npm install @nestjs/common @nestjs/core @nestjs/typeorm typeorm
npm install class-validator class-transformer
npm install @nestjs/swagger swagger-ui-express
npm install rxjs reflect-metadata

# Development dependencies
npm install -D @types/node typescript
```

## 🏗️ Quick Start

### 1. Create Your Entity

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from './crud-framework';

@Entity('products')
export class Product implements BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### 2. Create DTOs with Validation

```typescript
import { IsString, IsNumber, IsBoolean, IsOptional, Min, Max, Length } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @Length(1, 100)
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
```

### 3. Create Repository, Service, and Controller

```typescript
// Repository
@Injectable()
export class ProductRepository extends BaseRepository<Product> {
  constructor(
    @InjectRepository(Product)
    repository: Repository<Product>
  ) {
    super(repository);
  }

  // Add custom search logic
  protected addSearchConditions(queryBuilder: any, search: string): void {
    queryBuilder.andWhere('entity.name ILIKE :search', { search: `%${search}%` });
  }
}

// Service
@Injectable()
export class ProductService extends BaseService<Product> {
  constructor(protected productRepository: ProductRepository) {
    super(productRepository);
  }

  protected async beforeCreate(data: DeepPartial<Product>): Promise<void> {
    // Custom business validation
    if (data.price && data.price > 10000) {
      throw new BadRequestException('Product price cannot exceed $10,000');
    }
  }
}

// Controller
@Controller('products')
@UseGuards(PermissionGuard)
export class ProductController extends BaseController<Product> {
  constructor(public productService: ProductService) {
    super(productService);
  }

  // Add custom endpoints as needed
  @Get('featured')
  @Public()
  async getFeaturedProducts() {
    return this.productService.findMany({ filters: { isActive: true } });
  }
}
```

### 4. Setup Module

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    CrudModule, // Global CRUD configuration
  ],
  providers: [ProductRepository, ProductService],
  controllers: [ProductController],
  exports: [ProductService],
})
export class ProductModule {}
```

## 🔧 Configuration Patterns

### Pattern 1: Full CRUD (Default)

```typescript
@Controller('products')
export class ProductController extends BaseController<Product> {
  constructor(public productService: ProductService) {
    super(productService);
  }
  // Inherits all CRUD operations: GET, POST, PUT, DELETE
}
```

### Pattern 2: Selective Operations

```typescript
@Controller('audit-logs')
export class AuditLogController extends BaseController<AuditLog> {
  constructor(public auditLogService: AuditLogService) {
    super(auditLogService);
  }

  // Disable write operations
  async create(): Promise<never> {
    throw new ForbiddenException('Audit logs cannot be created manually');
  }

  async update(): Promise<never> {
    throw new ForbiddenException('Audit logs cannot be modified');
  }

  async delete(): Promise<never> {
    throw new ForbiddenException('Audit logs cannot be deleted');
  }
}
```

### Pattern 3: Mixed Public/Private Access

```typescript
@Controller('articles')
@UseGuards(PermissionGuard)
export class ArticleController extends BaseController<Article> {
  constructor(public articleService: ArticleService) {
    super(articleService);
  }

  @Get()
  @Public() // Public read access
  async findMany(@Query() query: CrudQueryDto) {
    return super.findMany(query);
  }

  @Post()
  @RequirePermissions(Permission.CREATE_USER) // Authenticated write
  async create(@Body() data: CreateArticleDto) {
    return super.create(data);
  }
}
```

### Pattern 4: Resource Ownership

```typescript
@Controller('documents')
@UseGuards(PermissionGuard, ResourceOwnershipGuard)
export class DocumentController extends BaseController<Document> {
  constructor(public documentService: DocumentService) {
    super(documentService);
  }

  @Post()
  @RequirePermissions(Permission.CREATE_USER)
  async create(@Body() data: CreateDocumentDto, @Req() request: any) {
    return super.create({ ...data, userId: request.user.id });
  }
}
```

## 🔐 Permission System

### Define Permissions

```typescript
export enum Permission {
  // User permissions
  CREATE_USER = 'create:user',
  READ_USER = 'read:user',
  UPDATE_USER = 'update:user',
  DELETE_USER = 'delete:user',
  LIST_USER = 'list:user',
  
  // Admin permissions
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}
```

### Apply Permissions

```typescript
@Controller('users')
@UseGuards(PermissionGuard)
export class UserController extends BaseController<User> {
  @Post()
  @RequirePermissions(Permission.CREATE_USER)
  async create(@Body() data: CreateUserDto) {
    return super.create(data);
  }

  @Put(':id/roles')
  @RequirePermissions(Permission.ADMIN) // Admin only
  async updateRoles(@Param('id') id: string, @Body() body: { roles: string[] }) {
    // Implementation
  }

  @Get('me')
  @Public() // Allow authenticated users to see own profile
  async getProfile(@Req() request: any) {
    return this.userService.findOne(request.user.id);
  }
}
```

## ✅ Validation System

### Basic Validation

```typescript
export class CreateUserDto {
  @IsString()
  @Length(2, 50)
  name: string;

  @IsEmail()
  email: string;

  @IsNumber()
  @Min(18)
  @Max(120)
  age: number;
}
```

### Advanced Validation with Custom Rules

```typescript
export class CreateOrderDto {
  @IsUUID()
  customerId: string;

  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  @IsArray()
  items: OrderItemDto[];

  @IsNumber()
  @Min(0)
  total: number;
}

// Custom validation in service
@Injectable()
export class OrderService extends BaseService<Order> {
  protected async beforeCreate(data: DeepPartial<Order>): Promise<void> {
    // Custom business validation
    const calculatedTotal = data.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    if (Math.abs(calculatedTotal - data.total) > 0.01) {
      throw new BadRequestException('Order total does not match item calculations');
    }
  }
}
```

## 📊 Querying and Filtering

### Basic Usage

```typescript
// GET /api/users?page=1&limit=10&sortBy=name&sortOrder=ASC
await userService.findMany({
  page: 1,
  limit: 10,
  sortBy: 'name',
  sortOrder: 'ASC'
});

// With filters
// GET /api/users?filters[isActive]=true&search=john
await userService.findMany({
  filters: { isActive: true },
  search: 'john'
});

// With relations
// GET /api/users?relations=profile,orders
await userService.findMany({
  relations: ['profile', 'orders']
});
```

### Custom Search Implementation

```typescript
@Injectable()
export class ProductRepository extends BaseRepository<Product> {
  protected addSearchConditions(queryBuilder: any, search: string): void {
    queryBuilder.andWhere(
      '(entity.name ILIKE :search OR entity.description ILIKE :search)',
      { search: `%${search}%` }
    );
  }
}
```

## 🎣 Lifecycle Hooks

```typescript
@Injectable()
export class UserService extends BaseService<User> {
  protected async beforeCreate(data: DeepPartial<User>): Promise<void> {
    // Validate before creation
    await this.validateUniqueEmail(data.email);
  }

  protected async afterCreate(entity: User): Promise<void> {
    // Send welcome email
    await this.emailService.sendWelcomeEmail(entity.email);
    
    // Create audit log
    await this.auditService.logAction('CREATE_USER', entity.id);
  }

  protected async beforeUpdate(existing: User, data: DeepPartial<User>): Promise<void> {
    // Check if sensitive data is being changed
    if (data.email && data.email !== existing.email) {
      await this.validateEmailChange(existing, data.email);
    }
  }

  protected async afterUpdate(entity: User): Promise<void> {
    // Invalidate cache
    await this.cacheService.invalidate(`user:${entity.id}`);
  }

  protected async beforeDelete(entity: User): Promise<void> {
    // Check if user has dependent resources
    const orderCount = await this.orderService.countByUserId(entity.id);
    if (orderCount > 0) {
      throw new BadRequestException('Cannot delete user with existing orders');
    }
  }
}
```

## 🏭 Factory Pattern Usage

```typescript
// For dynamic controller creation
const DynamicProductController = createBaseController(
  Product,
  ProductService,
  {
    operations: [CrudOperation.CREATE, CrudOperation.READ, CrudOperation.UPDATE],
  }
);

// For dynamic service creation
const DynamicProductService = createBaseService(Product, ProductRepository);
```

## 🔄 Migration Guide

### From Existing Controllers

```typescript
// Before: Manual CRUD implementation
@Controller('products')
export class ProductController {
  constructor(private productService: ProductService) {}

  @Post()
  async create(@Body() data: any) {
    return this.productService.create(data);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  // ... more boilerplate
}

// After: Using CRUD framework
@Controller('products')
export class ProductController extends BaseController<Product> {
  constructor(public productService: ProductService) {
    super(productService);
  }
  
  // All CRUD operations inherited automatically
  // Add only custom endpoints
}
```

## 🧪 Testing

```typescript
describe('ProductController', () => {
  let controller: ProductController;
  let service: ProductService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ProductService,
          useValue: {
            create: jest.fn(),
            findOne: jest.fn(),
            findMany: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ProductController>(ProductController);
    service = module.get<ProductService>(ProductService);
  });

  it('should create a product', async () => {
    const createDto = { name: 'Test Product', price: 99.99 };
    const expectedResult = { id: '1', ...createDto };

    jest.spyOn(service, 'create').mockResolvedValue(expectedResult);

    const result = await controller.create(createDto);
    expect(result).toEqual(expectedResult);
    expect(service.create).toHaveBeenCalledWith(createDto);
  });
});
```

## 🚀 Production Considerations

### Performance

- **Database Indexing**: Ensure proper indexes on frequently queried fields
- **Query Optimization**: Use `relations` parameter judiciously
- **Pagination**: Always use pagination for large datasets
- **Caching**: Implement Redis caching for frequently accessed data

```typescript
@Injectable()
export class UserService extends BaseService<User> {
  constructor(
    protected userRepository: UserRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {
    super(userRepository);
  }

  async findOne(id: string): Promise<User | null> {
    const cacheKey = `user:${id}`;
    let user = await this.cacheManager.get<User>(cacheKey);
    
    if (!user) {
      user = await super.findOne(id);
      if (user) {
        await this.cacheManager.set(cacheKey, user, { ttl: 300 }); // 5 minutes
      }
    }
    
    return user;
  }
}
```

### Security

- **Input Validation**: Always use DTOs with validation decorators
- **Permission Checks**: Implement proper RBAC using the permission system
- **Rate Limiting**: Add rate limiting for API endpoints
- **SQL Injection**: The framework uses TypeORM QueryBuilder which prevents SQL injection

### Error Handling

```typescript
@Injectable()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException 
      ? exception.getStatus() 
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message || 'Internal server error',
    };

    response.status(status).json(errorResponse);
  }
}
```

## 🔮 Advanced Features

### Multi-tenancy

```typescript
@Injectable()
export class TenantService extends BaseService<Tenant> {
  async findMany(query: CrudQuery, tenantId: string) {
    // Automatically filter by tenant
    return super.findMany({
      ...query,
      filters: { ...query.filters, tenantId }
    });
  }
}
```

### Soft Deletes

```typescript
@Injectable()
export class SoftDeleteService<T extends BaseEntity & { deletedAt?: Date }> extends BaseService<T> {
  async delete(id: string | number): Promise<boolean> {
    const result = await this.baseRepository.update(id, { 
      deletedAt: new Date() 
    } as any);
    return !!result;
  }

  async findMany(query: CrudQuery) {
    // Automatically exclude soft-deleted records
    return super.findMany({
      ...query,
      filters: { ...query.filters, deletedAt: null }
    });
  }
}
```

## 📚 Best Practices

1. **Always use DTOs** with proper validation decorators
2. **Implement proper error handling** in lifecycle hooks
3. **Use permissions** for access control, not just authentication
4. **Override search logic** in repositories for entity-specific search
5. **Implement audit logging** for sensitive operations
6. **Use transactions** for operations that modify multiple entities
7. **Cache frequently accessed data** appropriately
8. **Document custom endpoints** with Swagger decorators

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.