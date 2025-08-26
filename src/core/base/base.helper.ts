import { Delete, Get, Post, Put } from '@nestjs/common';
import { createCrudMixin } from './base.mixins';
import { BaseService } from './base.service';
import { BaseEntity, CrudConfig, CrudOperation } from './base.types';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

// Helper function to create CRUD controller with proper decorators
export function CrudController<T extends BaseEntity>(config: CrudConfig) {
  const operations = config.operations || Object.values(CrudOperation);

  return function <
    TBase extends new (...args: any[]) => { service: BaseService<T> },
  >(Base: TBase) {
    // Apply the mixin first
    const MixedClass = createCrudMixin<T>(config)(Base);

    // Then apply route decorators
    if (
      operations.includes(CrudOperation.CREATE) &&
      MixedClass.prototype.create
    ) {
      Post()(
        MixedClass.prototype,
        'create',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'create') ?? {},
      );
      ApiOperation({ summary: `Create new ${config.entity.name}` })(
        MixedClass.prototype,
        'create',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'create') ?? {},
      );
    }

    if (
      operations.includes(CrudOperation.READ) &&
      MixedClass.prototype.findOne
    ) {
      Get(':id')(
        MixedClass.prototype,
        'findOne',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'findOne') ?? {},
      );
      ApiOperation({ summary: `Get ${config.entity.name} by ID` })(
        MixedClass.prototype,
        'findOne',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'findOne') ?? {},
      );
    }

    if (
      operations.includes(CrudOperation.LIST) &&
      MixedClass.prototype.findMany
    ) {
      Get()(
        MixedClass.prototype,
        'findMany',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'findMany') ?? {},
      );
      ApiOperation({
        summary: `Get ${config.entity.name} list with pagination`,
      })(
        MixedClass.prototype,
        'findMany',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'findMany') ?? {},
      );
    }

    if (
      operations.includes(CrudOperation.UPDATE) &&
      MixedClass.prototype.update
    ) {
      Put(':id')(
        MixedClass.prototype,
        'update',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'update') ?? {},
      );
      ApiOperation({ summary: `Update ${config.entity.name}` })(
        MixedClass.prototype,
        'update',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'update') ?? {},
      );
    }

    if (
      operations.includes(CrudOperation.DELETE) &&
      MixedClass.prototype.delete
    ) {
      Delete(':id')(
        MixedClass.prototype,
        'delete',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'delete') ?? {},
      );
      ApiOperation({ summary: `Delete ${config.entity.name}` })(
        MixedClass.prototype,
        'delete',
        Object.getOwnPropertyDescriptor(MixedClass.prototype, 'delete') ?? {},
      );
    }

    // Apply class-level decorators
    ApiTags(config.entity.name)(MixedClass);

    return MixedClass;
  };
}
