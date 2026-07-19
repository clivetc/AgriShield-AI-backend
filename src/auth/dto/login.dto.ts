import { IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @IsString()
  public username!: string;

  @IsString()
  public password!: string;

  @IsOptional()
  @IsString()
  public scope?: string;

  @IsOptional()
  @IsString()
  public grant_type?: string;

  @IsOptional()
  @IsString()
  public client_id?: string;

  @IsOptional()
  @IsString()
  public client_secret?: string;
}
