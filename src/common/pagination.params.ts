import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationParams {
  @IsOptional()
  @Type(() => Number) // convert argument to a number.
  @IsInt()
  @Min(1) // there are no pages before page one, we set a minimum.
  @Max(10000) // it shouldn't be here since we never know how many pages we might have.
  limit: number = 10;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  // this is zero, which means we use the results from the very first result.
  offset: number = 0; // how many items since the first one from the results should be skipped by default
}
