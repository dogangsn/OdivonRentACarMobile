/// <reference types="jest" />
import { ApiError, api, setTokenProvider } from '@/api/client';

// jest.mock çağrıları importlardan önce çalışacak şekilde yukarı taşınır.
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.2.3', extra: { apiBaseUrl: 'https://api.test/v1' } } }));

const fetchMock = jest.fn();
globalThis.fetch = fetchMock as unknown as typeof fetch;

function respond(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });
}

describe('api client', () => {
  beforeEach(() => fetchMock.mockReset());

  it('unwraps {success,data}, drops empty params and sends auth + version headers', async () => {
    setTokenProvider(async () => 'tok');
    respond(200, { success: true, data: { items: [], total: 0 }, meta: { requestId: 'r' } });
    await expect(api.get('/rentacar/vehicles', { branchId: undefined, search: '', limit: 500 })).resolves.toEqual({ items: [], total: 0 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/v1/rentacar/vehicles?limit=500');
    expect(init.headers.Authorization).toBe('Bearer tok');
    expect(init.headers['X-Client-Version']).toBe('1.2.3');
  });

  it('maps API error envelope to ApiError', async () => {
    respond(402, { success: false, error: { code: 'SUBSCRIPTION_EXPIRED', message: 'Süre doldu' } });
    await expect(api.get('/rentacar/me')).rejects.toMatchObject({ status: 402, code: 'SUBSCRIPTION_EXPIRED' });
  });

  it('reports network failures', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(api.get('/x')).rejects.toBeInstanceOf(ApiError);
  });
});
