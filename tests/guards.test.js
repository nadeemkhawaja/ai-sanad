import { describe, expect, it } from 'vitest';
import { chatEndpoint, hostKind, isCrossSite } from '../lib/guards.mjs';

describe('hostKind', () => {
  it.each([
    ['http://localhost:11434', 'private'], ['http://127.0.0.1', 'private'], ['http://2130706433', 'private'],
    ['http://[::1]:11434', 'private'], ['http://[::ffff:127.0.0.1]', 'private'], ['http://[fd12::1]', 'private'],
    ['http://10.1.2.3', 'private'], ['http://172.16.0.1', 'private'], ['http://172.32.0.1', 'public'],
    ['http://192.168.1.5', 'private'], ['http://studio.local', 'private'],
    ['http://169.254.169.254', 'blocked'], ['http://0.0.0.0', 'blocked'], ['http://[fe80::1]', 'blocked'],
    ['http://example.com', 'public'], ['http://10.evil.example', 'public'], ['http://localhost.evil.example', 'public'],
  ])('%s is %s', (address, kind) => expect(hostKind(new URL(address).hostname)).toBe(kind));
});

describe('chatEndpoint', () => {
  it.each([
    ['192.168.1.5:11434', 'http://192.168.1.5:11434/v1/chat/completions'],
    ['http://host:8000/v1/', 'http://host:8000/v1/chat/completions'],
    ['http://host/ollama/v1', 'http://host/ollama/v1/chat/completions'],
    ['http://host/v1/chat/completions', 'http://host/v1/chat/completions'],
    ['LOCAL_LLM_BASE_URL=http://host:1', 'http://host:1/v1/chat/completions'],
    ['http://host/admin?x=/v1', 'http://host/v1/chat/completions'],
  ])('%s', (typed, endpoint) => expect(chatEndpoint(typed).href).toBe(endpoint));
  it('throws on nonsense', () => expect(() => chatEndpoint('http://')).toThrow());
});

describe('isCrossSite', () => {
  it.each([
    [{}, false],
    [{ 'sec-fetch-site': 'same-origin', origin: 'https://public.example', host: 'internal:3210' }, false],
    [{ 'sec-fetch-site': 'same-site' }, true],
    [{ origin: 'http://10.0.0.2:3210', host: '10.0.0.2:3210' }, false],
    [{ origin: 'https://app.example', host: 'internal', 'x-forwarded-host': 'app.example' }, false],
    [{ origin: 'http://localhost:8080', host: 'localhost:3210' }, true],
    [{ origin: 'null', host: 'localhost:3210' }, true],
  ])('%j → %s', (headers, expected) => expect(isCrossSite(headers)).toBe(expected));
});
