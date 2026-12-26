export interface CsrfTokenResponse {
  headerName: string;
  parameterName: string;
  token: string;
}

export interface ApiErrorResponse {
  status: number;
  title: string;
  detail: string;
  code: ApiErrorCode;
  errors?: Record<string, string[]>;
}

type ApiErrorCode =
  "VALIDATION_ERROR" |
  "INVALID_REQUEST_BODY" |
  "INVALID_CREDENTIALS" | 
  "REGISTRATION_CONFLICT" | 
  "INTERNAL_ERROR"