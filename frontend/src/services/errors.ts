/** The request never got a response (offline, DNS, CORS, server down). */
export class NetworkError extends Error {
  override name = 'NetworkError';
}

/** The server responded, but not with a payment result. */
export class ServerError extends Error {
  override name = 'ServerError';
  readonly httpStatus: number;

  constructor(httpStatus: number) {
    super(`Unexpected response (${httpStatus})`);
    this.httpStatus = httpStatus;
  }
}
