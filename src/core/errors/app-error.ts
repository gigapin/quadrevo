const problems = {
  'malformed-json': { status: 400, title: 'Malformed JSON' },
  'not-authorized': { status: 401, title: 'Unauthorized' },
  forbidden: { status: 403, title: 'Forbidden' },
  'not-found': { status: 404, title: 'Not Found' },
  conflict: { status: 409, title: 'Conflict' },
  'body-too-large': { status: 413, title: 'Request Body Too Large' },
  validation: { status: 422, title: 'Validation Failed' },
  'unknown-error': { status: 500, title: 'Internal Server Error' },
} as const;

const problemBaseUri = 'https://quadrevo.it/probs';

type ProblemType = keyof typeof problems;

export class AppError extends Error {
  override readonly name = 'AppError';
  readonly status: number;
  readonly type: string;
  readonly title: string;

  constructor(problem: ProblemType, readonly detail?: string) {
    const { status, title } = problems[problem];
    super(detail ?? title);
    this.status = status;
    this.type = `${problemBaseUri}/${problem}`;
    this.title = title;
  }

  toJson(instance: string) {
    return {
      type: this.type,
      title: this.title,
      status: this.status,
      ...(this.detail !== undefined && { detail: this.detail }),
      instance,
    };
  }
}
