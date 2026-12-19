import { DataSource } from 'typeorm';
import migrations from '../module/database/migrations';
import { UserEntity } from '../module/user/entities/user.entity';
import * as dotenv from 'dotenv';

const ENV_FILE = `.env`;

dotenv.config({ path: ENV_FILE });

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'password',
  database: process.env.DB_DATABASE ?? 'account-db',
  port: Number(process.env.DB_PORT ?? 5132),
  synchronize: false,
  entities: [UserEntity],
  migrations,
  migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
  migrationsTableName: process.env.DB_MIGRATIONS_TABLE_NAME,
});
