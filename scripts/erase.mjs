// Finds everything stored about one person, and deletes it when told to.
//   npm run db:erase -- name@company.com          lists it
//   npm run db:erase -- name@company.com --yes    deletes it for good
import pg from 'pg';

const [email, yes] = process.argv.slice(2);
if (!email?.includes('@')) { console.error('Give the person’s email address.'); process.exit(1); }

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query('select ref, kind, created_at from leads where lower(email) = lower($1) order by ref', [email]);
for (const r of rows) console.log(`#${r.ref}  ${r.kind}  ${r.created_at.toISOString()}`);

if (!rows.length) console.log('Nothing is stored under that address.');
else if (yes !== '--yes') console.log('Nothing deleted yet. Run it again with --yes at the end to delete these.');
else {
  // their emails go with the lead; their assessment goes too, unless another address also used it
  await client.query(
    `with gone as (delete from leads where lower(email) = lower($1) returning assessment_id)
     delete from assessments a where id in (select assessment_id from gone)
       and not exists (select 1 from leads where assessment_id = a.id and lower(email) <> lower($1))`, [email]);
  console.log('Deleted from the database. Copies remain in the team’s inbox and in Resend’s log: delete those by hand.');
}
await client.end();
