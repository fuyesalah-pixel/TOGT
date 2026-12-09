import { IsArray, IsDateString, IsEnum, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { GroupStatus } from '@prisma/client';

export class EmergencyContactDto {
  @IsString()
  @Length(1, 120)
  name: string;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  city?: string;

  @IsString()
  @Length(1, 40)
  phone: string;
}

export class UpdateGroupDto {
  @IsOptional()
  @IsString()
  @Length(2, 120)
  name?: string;

  @IsOptional()
  @IsString()
  packageId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsEnum(GroupStatus)
  status?: GroupStatus;

  @IsOptional()
  @IsString()
  @Length(0, 300)
  verificationMessage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  verificationPhones?: string[];

  @IsOptional()
  @IsString()
  @Length(0, 200)
  verificationEmail?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmergencyContactDto)
  emergencyContacts?: EmergencyContactDto[];
}
