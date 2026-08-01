import { IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateListingDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  public crop!: string;

  @IsNumber()
  @IsPositive()
  public quantity_kg!: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  public price_per_kg?: number;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  public location!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  public note?: string;
}
