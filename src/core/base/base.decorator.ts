import { SetMetadata } from '@nestjs/common';
import { BaseService } from './base.service';
import { CrudConfig, CrudOperation, CrudQuery } from './base.types';
import { ApiTags } from '@nestjs/swagger';

// ===== CRUD DECORATOR FOR AUTOMATIC CONTROLLER GENERATION =====
export const CRUD_CONFIG_KEY = 'crud_config';

// Interface to define the structure of a CRUD controller
interface CrudController {
  service: BaseService<any>;
  create?: (data: any) => Promise<any>;
  findOne?: (id: string | number) => Promise<any>;
  update?: (id: string | number, data: any) => Promise<any>;
  delete?: (id: string | number) => Promise<any>;
  findMany?: (query: CrudQuery) => Promise<any>;
}

export function Crud(config: CrudConfig) {
  return function <T extends new (...args: any[]) => CrudController>(
    constructor: T,
  ) {
    SetMetadata(CRUD_CONFIG_KEY, config)(constructor);

    // Apply API documentation
    ApiTags(config.entity.name)(constructor);

    return class extends constructor {
      constructor(...args: any[]) {
        super(...args);
        this.generateCrudMethods(config);
      }

      generateCrudMethods(config: CrudConfig) {
        const operations = config.operations || Object.values(CrudOperation);

        // Generate methods based on allowed operations
        operations.forEach((operation) => {
          switch (operation) {
            case CrudOperation.CREATE:
              this.generateCreateMethod(config);
              break;
            case CrudOperation.READ:
              this.generateReadMethod(config);
              break;
            case CrudOperation.UPDATE:
              this.generateUpdateMethod(config);
              break;
            case CrudOperation.DELETE:
              this.generateDeleteMethod(config);
              break;
            case CrudOperation.LIST:
              this.generateListMethod(config);
              break;
          }
        });
      }

      generateCreateMethod(config: CrudConfig) {
        if (!this.create) {
          (this as any).create = async (data: any) => {
            return await this.service.create(data);
          };
        }
      }

      generateReadMethod(config: CrudConfig) {
        if (!this.findOne) {
          (this as any).findOne = async (id: string | number) => {
            return await this.service.findOne(id);
          };
        }
      }

      generateUpdateMethod(config: CrudConfig) {
        if (!this.update) {
          (this as any).update = async (id: string | number, data: any) => {
            return await this.service.update(id, data);
          };
        }
      }

      generateDeleteMethod(config: CrudConfig) {
        if (!this.delete) {
          (this as any).delete = async (id: string | number) => {
            return await this.service.delete(id);
          };
        }
      }

      generateListMethod(config: CrudConfig) {
        if (!this.findMany) {
          (this as any).findMany = async (query: CrudQuery) => {
            return await this.service.findMany(query);
          };
        }
      }
    };
  };
}
