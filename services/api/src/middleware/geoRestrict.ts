import type { Request, Response, NextFunction } from 'express';

const ALLOWED_COUNTRIES = ['IN', 'IE'];

export function geoRestrict(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV !== 'production') {
    next();
    return;
  }

  const country = (
    req.headers['cf-ipcountry'] ??
    req.headers['x-country-code'] ??
    req.headers['x-forwarded-country'] ??
    'IN'
  ) as string;

  if (!ALLOWED_COUNTRIES.includes(country.toUpperCase())) {
    res.status(451).json({
      error: 'UnavailableForLegalReasons',
      message: 'Destiny Ireland is currently available in India and Ireland only.',
      statusCode: 451,
    });
    return;
  }

  next();
}
