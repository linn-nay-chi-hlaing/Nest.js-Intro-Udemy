import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TaskStatus } from './task.model';
import { TaskLabel } from './task-label.entity';
import { User } from '../users/user.entity';

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  title!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description!: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.OPEN,
  })
  status!: TaskStatus;

  @Column()
  userId!: string;

  // Second function lets us define the other side of the relationship, which is the user entity. The third parameter is an options object where we can specify that this relationship is required (nullable: false).
  @ManyToOne(() => User, (user) => user.tasks, { nullable: false })
  user!: User;

  @OneToMany(() => TaskLabel, (label) => label.task, {
    cascade: true,
  })
  labels!: TaskLabel[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

// cascade: true means that when we save a task, any associated labels will also be automatically saved to the database. This is useful for creating or updating tasks along with their labels in a single operation.

// if we set orphanedRowAction: 'delete' in task.entity.ts, when we update a task and remove a label from the labels array, it won't delete the labels from the database and it will try to set null to the taskId column of the label.
