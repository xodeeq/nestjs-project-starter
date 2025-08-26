import { Controller, Injectable, Type } from '@nestjs/common';
import { BaseEntity, CrudConfig, CrudOperation } from './base.types';
import { BaseRepository } from './base.repository';
import { Repository } from 'typeorm';
import { BaseService } from './base.service';
import { BaseController } from './base.controller';
import { Crud } from './base.decorator';

// ===== FACTORY FUNCTIONS FOR CREATING TYPED CLASSES =====
export function createBaseRepository<T extends BaseEntity>(
  entityClass: Type<T>,
): Type<BaseRepository<T>> {
  @Injectable()
  class DynamicRepository extends BaseRepository<T> {
    constructor(repository: Repository<T>) {
      super(repository);
    }
  }

  Object.defineProperty(DynamicRepository, 'name', {
    value: `${entityClass.name}Repository`,
  });

  return DynamicRepository;
}

export function createBaseService<T extends BaseEntity>(
  entityClass: Type<T>,
  repositoryClass: Type<BaseRepository<T>>,
): Type<BaseService<T>> {
  @Injectable()
  class DynamicService extends BaseService<T> {
    constructor(repository: BaseRepository<T>) {
      super(repository);
    }
  }

  Object.defineProperty(DynamicService, 'name', {
    value: `${entityClass.name}Service`,
  });

  return DynamicService;
}

export function createBaseController<T extends BaseEntity>(
  entityClass: Type<T>,
  serviceClass: Type<BaseService<T>>,
  config?: Partial<CrudConfig>,
): Type<BaseController<T>> {
  const operations = config?.operations || Object.values(CrudOperation);

  @Controller()
  class DynamicController extends BaseController<T> {
    constructor(service: BaseService<T>) {
      super(service);
    }
  }

  // Removed the Crud decorator usage since it's causing type issues
  // Instead, rely on the BaseController's built-in CRUD methods
  // For only selective operations, override methods in the extending class

  // Apply CRUD decorator if configuration provided
  //   if (config) {
  //     const fullConfig: CrudConfig = {
  //       entity: entityClass,
  //       operations,
  //       ...config,
  //     };
  //     Crud(fullConfig)(DynamicController);
  //   }

  Object.defineProperty(DynamicController, 'name', {
    value: `${entityClass.name}Controller`,
  });

  return DynamicController;
}
