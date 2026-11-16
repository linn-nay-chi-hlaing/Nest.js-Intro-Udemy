import { Injectable } from '@nestjs/common';
import { TaskStatus } from './task.model';
import { CreateTaskDto } from './create-task.dto';
import { UpdateTaskDto } from './update-task.dto';
import { UpdateTaskStatusDto } from './update-task-status.dto';
import { WrongTaskStatusException } from './exceptions/wrong-task-status.exception';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { Task } from './task.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTaskLabelDto } from './create-task-label';
import { TaskLabel } from './task-label.entity';
import { FindTaskParams } from './find-task.params';
import { PaginationParams } from '../common/pagination.params';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,

    @InjectRepository(TaskLabel)
    private readonly labelsRepository: Repository<TaskLabel>,
  ) {}

  // Validate status transition
  private isValidStatusTransition(
    currentStatus: TaskStatus,
    newStatus: TaskStatus,
  ): boolean {
    const statusOrder = [
      TaskStatus.OPEN,
      TaskStatus.IN_PROGRESS,
      TaskStatus.DONE,
    ];

    return statusOrder.indexOf(currentStatus) <= statusOrder.indexOf(newStatus);
  }

  // Unique labels by name, preventing duplicates from the request
  private getUniqueLabels(
    labelDtos: CreateTaskLabelDto[],
  ): CreateTaskLabelDto[] {
    const uniqueNames = [...new Set(labelDtos.map((label) => label.name))];
    return uniqueNames.map((name) => ({ name }));
  }

  // Find all tasks
  public async findAll1(
    filters: FindTaskParams,
    pagination: PaginationParams,
  ): Promise<[Task[], number]> {
    const where: FindOptionsWhere<Task> = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search?.trim()) {
      where.title = Like(`%${filters.search}%`);
      where.description = Like(`%${filters.search}%`);
    }

    return await this.tasksRepository.findAndCount({
      where,
      relations: ['labels'],
      skip: pagination.offset,
      take: pagination.limit,
    });
  }

  // Find all tasks2
  public async findAll(
    filters: FindTaskParams,
    pagination: PaginationParams,
  ): Promise<[Task[], number]> {
    const query = this.tasksRepository
      .createQueryBuilder('task') // alias for the main query - 'task' represents the tasks table
      .leftJoinAndSelect('task.labels', 'labels'); // join labels so they come back together with each task in the response

    if (filters.status) {
      // simple filter by status
      query.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters.search?.trim()) {
      // case-insensitive search on title or description
      query.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    // filter by the relationship data -> label name - this is filtering on relationship data
    // if we filtered directly on the joined 'labels' alias, we'd lose the other
    // labels attached to the task (since the join itself would get filtered)
    // so instead we use a subquery to find matching task IDs first
    if (filters.labels?.length) {
      const subQuery = query
        .subQuery() // Step 1: start building a subquery
        .select('labels.taskId') // select just the taskId column
        .from('task_label', 'labels') // from the task_label table, aliased as 'labels' (scoped to this subquery only - does NOT conflict with the 'labels' alias in the main query above)
        .where('labels.name IN (:...names)', { names: filters.labels }) // keep only rows whose label name matches the requested names
        .getQuery(); // returns the subquery as a raw SQL string to embed in the main query

      // Step 2: filter the main query by "task.id is in the result of the subquery"
      // this way we filter tasks by label, but still keep ALL of that task's labels
      // in the joined result (nothing gets lost)
      query.andWhere(`task.id IN ${subQuery}`);

      // the line below was the first (buggy) attempt: filtering directly on the
      // joined 'labels' alias also filters out the non-matching labels from the
      // response, so it's kept here commented out as a reminder not to do this

      // query.andWhere('labels.name IN (:...labelNames)', {
      //   names: filters.labels,
      // });
    }

    query.orderBy(`task.${filters.sortBy}`, filters.sortOrder);

    query.skip(pagination.offset).take(pagination.limit);
    return query.getManyAndCount();
  }

  // Find one task by id
  public async findOne(id: string): Promise<Task | null> {
    return await this.tasksRepository.findOne({
      where: { id },
      relations: ['labels'],
    });
  }

  // Create a new task
  public async create(createTaskDto: CreateTaskDto): Promise<Task> {
    if (createTaskDto.labels) {
      createTaskDto.labels = this.getUniqueLabels(createTaskDto.labels);
    }
    return await this.tasksRepository.save(createTaskDto);
  }

  // Update task status with validation
  public updateTaskStatus(
    task: Task,
    updateTaskStatus: UpdateTaskStatusDto,
  ): Promise<Task> {
    if (!this.isValidStatusTransition(task.status, updateTaskStatus.status)) {
      throw new WrongTaskStatusException();
    }
    task.status = updateTaskStatus.status;
    return this.tasksRepository.save(task);
  }

  // Update task details
  public updateTask(task: Task, updateTaskDto: UpdateTaskDto): Promise<Task> {
    if (updateTaskDto.labels) {
      updateTaskDto.labels = this.getUniqueLabels(updateTaskDto.labels);
    }
    Object.assign(task, updateTaskDto);
    return this.tasksRepository.save(task);
  }

  // Delete a task by id
  public async delete(task: Task): Promise<void> {
    await this.tasksRepository.remove(task);
  }

  // Add labels
  public async addLabels(
    task: Task,
    labelDtos: CreateTaskLabelDto[],
  ): Promise<Task> {
    const names = new Set(task.labels.map((label) => label.name)); // Duplicate dtos, Get existing names
    const labels = this.getUniqueLabels(labelDtos)
      .filter((dto) => !names.has(dto.name)) // New labels aren't already existing ones
      .map((label) => this.labelsRepository.create(label)); // Create new label entities
    task.labels = [...task.labels, ...labels];

    if (labels.length) {
      task.labels = [...task.labels, ...labels];
      return await this.tasksRepository.save(task);
    } // We save new ones, only if there are any real new ones

    return await this.tasksRepository.save(task);
  }

  // Remove labels
  public async removeLabels(
    task: Task,
    labelsToRemove: string[],
  ): Promise<Task> {
    // 1. Remove existing labels from labels array
    // 2. Ways to solve
    //    a) Remove labels from task->labels and save() the Task
    //    b) Query Builder - SQL that deletes labels

    task.labels = task.labels.filter(
      (label) => !labelsToRemove.includes(label.name),
    );

    return await this.tasksRepository.save(task);
  }
}
