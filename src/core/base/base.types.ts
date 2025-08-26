// ===== BASE INTERFACES AND TYPES =====
import { Type } from '@nestjs/common';

// Base entity interface that all entities should implement
export interface BaseEntity {
  id: string | number;
  createdAt?: Date;
  updatedAt?: Date;
}

// CRUD operation flags
export enum CrudOperation {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
}

// Configuration for CRUD operations
export interface CrudConfig {
  entity: Type<any>;
  dto?: {
    create?: Type<any>;
    update?: Type<any>;
    response?: Type<any>;
  };
  operations?: CrudOperation[];
  routes?: {
    prefix?: string;
    exclude?: string[];
  };
  validation?: {
    groups?: string[];
    transform?: boolean;
  };
}

// Pagination and filtering interfaces
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface FilterQuery {
  [key: string]: any;
}

export interface CrudQuery extends PaginationQuery {
  filters?: FilterQuery;
  search?: string;
  relations?: string[];
}
