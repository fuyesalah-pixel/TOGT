import { IsObject } from 'class-validator';

export class UpdateGroupSiteDto {
  /** Full content document for togtrading.com. Validated for shape + size in the service. */
  @IsObject()
  content!: Record<string, unknown>;
}
