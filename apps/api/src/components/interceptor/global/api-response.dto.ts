export class ApiResponseDto<T> {
  msg: string;
  data: T;

  constructor(msg: string, data: T) {
    this.msg = msg;
    if (data) {
      this.data = data;
    }
  }
}
