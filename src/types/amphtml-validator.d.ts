declare module "amphtml-validator" {
  export interface ValidationError {
    severity: string;
    line: number;
    col: number;
    message: string;
    specUrl: string | null;
    category: string;
    code: string;
    params: string[];
  }

  export interface ValidationResult {
    status: "PASS" | "FAIL";
    errors: ValidationError[];
  }

  export interface Validator {
    validateString(html: string, htmlFormat?: string): ValidationResult;
  }

  const amphtmlValidator: {
    getInstance(validatorJs?: string, userAgent?: string): Promise<Validator>;
  };

  export default amphtmlValidator;
}
