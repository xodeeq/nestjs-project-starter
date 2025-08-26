import { DeepPartial } from 'typeorm';
import { BaseEntity, CrudConfig, CrudOperation, CrudQuery } from './base.types';
import { BaseService } from './base.service';

export interface CrudMethods<T extends BaseEntity> {
  create?(data: DeepPartial<T>): Promise<T>;
  findOne?(id: string | number): Promise<T | null>;
  findMany?(query: CrudQuery): Promise<{ data: T[]; total: number }>;
  update?(id: string | number, data: DeepPartial<T>): Promise<T | null>;
  delete?(id: string | number): Promise<{ deleted: boolean }>;
}

export function createCrudMixin<T extends BaseEntity>(config: CrudConfig) {
  const operations = config.operations || Object.values(CrudOperation);

  return function <
    TBase extends new (...args: any[]) => { service: BaseService<T> },
  >(Base: TBase) {
    return class extends Base implements CrudMethods<T> {
      // Only create methods for allowed operations
      create = operations.includes(CrudOperation.CREATE)
        ? async (data: DeepPartial<T>): Promise<T> => {
            return await this.service.create(data);
          }
        : undefined;

      findOne = operations.includes(CrudOperation.READ)
        ? async (id: string | number): Promise<T | null> => {
            return await this.service.findOne(id);
          }
        : undefined;

      findMany = operations.includes(CrudOperation.LIST)
        ? async (
            query: CrudQuery = {},
          ): Promise<{ data: T[]; total: number }> => {
            return await this.service.findMany(query);
          }
        : undefined;

      update = operations.includes(CrudOperation.UPDATE)
        ? async (
            id: string | number,
            data: DeepPartial<T>,
          ): Promise<T | null> => {
            return await this.service.update(id, data);
          }
        : undefined;

      delete = operations.includes(CrudOperation.DELETE)
        ? async (id: string | number): Promise<{ deleted: boolean }> => {
            const deleted = await this.service.delete(id);
            return { deleted };
          }
        : undefined;
    };
  };
}
