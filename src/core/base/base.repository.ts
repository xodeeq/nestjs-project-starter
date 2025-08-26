import { DeepPartial, FindOptionsWhere, Repository } from 'typeorm';
import { BaseEntity, CrudQuery } from './base.types';

// ===== BASE REPOSITORY ABSTRACTION =====
export abstract class BaseRepository<T extends BaseEntity> {
  constructor(protected repository: Repository<T>) {}

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return await this.repository.save(entity);
  }

  async findOne(
    criteria: FindOptionsWhere<T> | string | number,
    relations?: string[],
  ): Promise<T | null> {
    if (typeof criteria === 'string' || typeof criteria === 'number') {
      return await this.repository.findOne({
        where: { id: criteria } as FindOptionsWhere<T>,
        relations,
      });
    }
    return await this.repository.findOne({ where: criteria, relations });
  }

  async findMany(query: CrudQuery = {}): Promise<{ data: T[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      filters = {},
      search,
      relations = [],
    } = query;

    const queryBuilder = this.repository.createQueryBuilder('entity');

    // Add relations
    relations.forEach((relation) => {
      queryBuilder.leftJoinAndSelect(`entity.${relation}`, relation);
    });

    // Add filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryBuilder.andWhere(`entity.${key} = :${key}`, { [key]: value });
      }
    });

    // Add search functionality (override in specific repositories)
    if (search) {
      this.addSearchConditions(queryBuilder, search);
    }

    // Add sorting
    queryBuilder.orderBy(`entity.${sortBy}`, sortOrder);

    // Add pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async update(id: string | number, data: DeepPartial<T>): Promise<T | null> {
    await this.repository.update(id, data as any);
    return this.findOne(id);
  }

  async delete(id: string | number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return typeof result.affected === 'number' && result.affected > 0;
  }

  // Override this method in specific repositories for custom search logic
  protected addSearchConditions(queryBuilder: any, search: string): void {
    // Default implementation - can be overridden
  }
}
