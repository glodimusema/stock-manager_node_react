import 'dotenv/config';

export const env = {
  port: process.env.PORT ?? '4000',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET!,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET!,
  dbUrl: process.env.DATABASE_URL!,
  nodeEnv: process.env.NODE_ENV ?? 'development'
};
