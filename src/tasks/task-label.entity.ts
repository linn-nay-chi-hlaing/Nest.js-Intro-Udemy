import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Task } from './task.entity';

@Entity()
@Unique(['name', 'taskId'])
export class TaskLabel {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  // @Index() decorator is used to create an index on the name column, which can improve query performance when searching for labels by name. If we don't add the @Index() decorator, the database will not create an index for the name column, and quries that filter by name may be slower, especially as the number of labels grows.
  @Index()
  name!: string;

  @Column()
  taskId!: string;

  @ManyToOne(() => Task, (task) => task.labels, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  task!: Task;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

// {onDelete: 'CASCADE'} means that if a task is deleted, all associated labels will also be automatically deleted from the database. This helps maintain data integrity and prevents orphaned records in the TaskLabel table when a Task is removed.

// orphanedRowAction: 'delete' means that if a label is removed from the labels array of a task and then the task is saved, that label will be automatically deleted from the database.
