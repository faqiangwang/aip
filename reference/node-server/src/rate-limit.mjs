export class RateLimiter {
  constructor({ windowMs, max }) {
    this.windowMs = windowMs;
    this.max = max;
    this.buckets = new Map();
  }

  check(key, now = Date.now()) {
    const current = this.buckets.get(key);

    if (!current || current.resetAt <= now) {
      const next = {
        count: 1,
        resetAt: now + this.windowMs
      };
      this.buckets.set(key, next);
      return {
        allowed: true,
        limit: this.max,
        remaining: this.max - 1,
        resetAt: next.resetAt
      };
    }

    current.count += 1;
    const allowed = current.count <= this.max;

    return {
      allowed,
      limit: this.max,
      remaining: Math.max(this.max - current.count, 0),
      resetAt: current.resetAt
    };
  }
}

