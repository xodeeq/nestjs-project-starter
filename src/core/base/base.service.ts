import { DeepPartial } from 'typeorm';
import { BaseRepository } from './base.repository';
import { BaseEntity, CrudQuery } from './base.types';

// ===== BASE SERVICE ABSTRACTION =====
export abstract class BaseService<T extends BaseEntity> {
  constructor(protected baseRepository: BaseRepository<T>) {}

  async create(data: DeepPartial<T>): Promise<T> {
    await this.beforeCreate(data);
    const result = await this.baseRepository.create(data);
    await this.afterCreate(result);
    return result;
  }

  async findOne(id: string | number, relations?: string[]): Promise<T | null> {
    return await this.baseRepository.findOne(id, relations);
  }

  async findMany(query: CrudQuery = {}) {
    return await this.baseRepository.findMany(query);
  }

  async update(id: string | number, data: DeepPartial<T>): Promise<T | null> {
    const existing = await this.findOne(id);
    if (!existing) return null;

    await this.beforeUpdate(existing, data);
    const result = await this.baseRepository.update(id, data);
    if (result) {
      await this.afterUpdate(result);
    }
    return result;
  }

  async delete(id: string | number): Promise<boolean> {
    const existing = await this.findOne(id);
    if (!existing) return false;

    await this.beforeDelete(existing);
    const result = await this.baseRepository.delete(id);
    if (result) {
      await this.afterDelete(existing);
    }
    return result;
  }

  // Lifecycle hooks - override as needed
  protected async beforeCreate(data: DeepPartial<T>): Promise<void> {}
  protected async afterCreate(entity: T): Promise<void> {}
  protected async beforeUpdate(
    existing: T,
    data: DeepPartial<T>,
  ): Promise<void> {}
  protected async afterUpdate(entity: T): Promise<void> {}
  protected async beforeDelete(entity: T): Promise<void> {}
  protected async afterDelete(entity: T): Promise<void> {}
}
