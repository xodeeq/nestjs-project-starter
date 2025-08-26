import { Body, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { BaseService } from './base.service';
import { BaseEntity, type CrudQuery } from './base.types';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { type DeepPartial } from 'typeorm';

// ===== BASE CONTROLLER ABSTRACTION =====
export abstract class BaseController<T extends BaseEntity> {
  constructor(public service: BaseService<T>) {}

  @Post()
  @ApiOperation({ summary: 'Create new entity' })
  @ApiResponse({ status: 201, description: 'Entity created successfully' })
  async create(@Body() data: DeepPartial<T>): Promise<T> {
    return await this.service.create(data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get entity by ID' })
  @ApiResponse({ status: 200, description: 'Entity found' })
  @ApiResponse({ status: 404, description: 'Entity not found' })
  async findOne(@Param('id') id: string): Promise<T | null> {
    return await this.service.findOne(id);
  }

  @Get()
  @ApiOperation({ summary: 'Get entities with pagination and filtering' })
  @ApiResponse({ status: 200, description: 'Entities retrieved successfully' })
  async findMany(@Query() query: CrudQuery) {
    return await this.service.findMany(query);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update entity' })
  @ApiResponse({ status: 200, description: 'Entity updated successfully' })
  @ApiResponse({ status: 404, description: 'Entity not found' })
  async update(
    @Param('id') id: string,
    @Body() data: DeepPartial<T>,
  ): Promise<T | null> {
    return await this.service.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete entity' })
  @ApiResponse({ status: 200, description: 'Entity deleted successfully' })
  @ApiResponse({ status: 404, description: 'Entity not found' })
  async delete(@Param('id') id: string): Promise<{ deleted: boolean }> {
    const deleted = await this.service.delete(id);
    return { deleted };
  }
}
