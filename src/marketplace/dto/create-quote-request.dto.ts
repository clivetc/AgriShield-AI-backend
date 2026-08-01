import { IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateQuoteRequestDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  public crop!: string;

  @IsNumber()
  @IsPositive()
  public quantity_kg!: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  public note?: string;
}
