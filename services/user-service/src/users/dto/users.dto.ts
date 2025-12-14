import { IsString, IsOptional, IsEnum } from 'class-validator';

export enum OrganizationType {
    UNIVERSITY = 'university',
    COLLEGE = 'college',
    SCHOOL = 'school',
    COMPANY = 'company',
    OTHER = 'other',
}

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    avatarUrl?: string;
}

export class CreateOrganizationDto {
    @IsString()
    name: string;

    @IsEnum(OrganizationType)
    type: OrganizationType;

    @IsOptional()
    @IsString()
    domain?: string;

    @IsOptional()
    settings?: Record<string, any>;
}

export class UpdateOrganizationDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsEnum(OrganizationType)
    type?: OrganizationType;

    @IsOptional()
    @IsString()
    domain?: string;

    @IsOptional()
    settings?: Record<string, any>;
}
