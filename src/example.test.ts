import { MikroORM, SqliteDriver, defineEntity, p } from '@mikro-orm/sql';
import { Migrator } from '@mikro-orm/migrations';
import { D1Dialect } from 'kysely-d1';
import { Miniflare } from 'miniflare';

const User = defineEntity({
  name: 'User',
  properties: {
    id: p.integer().primary(),
    name: p.string(),
  },
});

let miniflare: Miniflare;
let orm: MikroORM;

beforeAll(async () => {
  miniflare = new Miniflare({
    modules: true,
    script: 'export default { fetch: () => new Response() }',
    d1Databases: ['DB'],
  });

  orm = await MikroORM.init({
    driver: SqliteDriver,
    dbName: 'd1',
    entities: [User],
    driverOptions: new D1Dialect({ database: await miniflare.getD1Database('DB') }),
    implicitTransactions: false,
    extensions: [Migrator],
    migrations: { migrationsList: [], transactional: false, allOrNothing: false },
    debug: ['query'],
  });
});

afterAll(async () => {
  await orm.close(true);
  await miniflare.dispose();
});

test('migrator can create its table on an empty D1 database', async () => {
  await expect(orm.migrator.up()).resolves.toEqual([]);
});
