import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { TaskStatus } from './task.model';
import { CreateTaskLabelDto } from './create-task-label';
import { Type } from 'class-transformer';

export class CreateTaskDto {
  @IsNotEmpty()
  @IsString()
  title!: string;

  @IsNotEmpty()
  @IsString()
  description!: string;

  @IsNotEmpty()
  @IsEnum(TaskStatus)
  status!: TaskStatus;

  // temporary measure
  @IsNotEmpty()
  @IsUUID()
  userId!: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateTaskLabelDto)
  labels?: CreateTaskLabelDto[];
}

// @ValidateNested({ each: true }) for an array of objects, but @ValidateNested() for a single object

// {
//   "title": "Task 1",
//   "description": "This is task 1",
//   "status": "OPEN",
//   "userId": "user-uuid",
//   "labels": [
//    {
//     "name": "Label 1"
//    },
//    {
//     "name": "Label 2"
//    },
//   ]
// }
