import { PipeTransform, Injectable, BadRequestException } from "@nestjs/common";
import { ZodType } from "zod";

@Injectable()
export class ZodValidationPipe<T> implements PipeTransform {
  constructor(private readonly schema: ZodType<T, any>) {}

  transform(value: any): T {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const issues = result.error.issues.map(i => `${i.path.join(".")}: ${i.message}`);
      throw new BadRequestException({ message: "Validation failed", errors: issues });
    }
    return result.data;
  }
}
