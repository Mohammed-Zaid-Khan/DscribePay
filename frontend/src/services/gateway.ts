import { API_URL } from '../config';
import type { Gateway } from '../types/payment';
import { apiGateway, warmUpApi } from './apiGateway';
import { mockGateway } from './mockGateway';

/** The backend is used when configured, otherwise the in-browser mock. */
export const gateway: Gateway = API_URL ? apiGateway : mockGateway;

export const warmUpGateway = (): void => {
  if (API_URL) warmUpApi();
};
