import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { users } from './drizzle/schema.ts';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

const allUsers = await db.select().from(users);

console.log('\n=== USUÁRIOS CADASTRADOS ===\n');
allUsers.forEach((user, index) => {
  console.log(`\n${index + 1}. ${user.name || 'Sem nome'}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Role: ${user.role}`);
  console.log(`   OpenID: ${user.openId || 'N/A'}`);
  console.log(`   Cadastrado em: ${user.createdAt}`);
  console.log(`   Último login: ${user.lastSignedIn}`);
});

console.log(`\n\nTotal: ${allUsers.length} usuários\n`);

await connection.end();
