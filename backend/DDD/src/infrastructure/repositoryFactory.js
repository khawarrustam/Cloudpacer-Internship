/**
 * Create matching auth and todo repositories for the selected database.
 */

import { MongoClient } from 'mongodb';
import pg from 'pg';

import { logStep } from '../logging.js';
import { FirestoreAuthRepository } from './firestore/authRepository.js';
import { FirestoreRestClient } from './firestore/restClient.js';
import { FirestoreTodoRepository } from './firestore/todoRepository.js';
import { GitHubOAuthClient } from './githubOAuth.js';
import { MongoAuthRepository } from './mongodb/authRepository.js';
import { MongoTodoRepository } from './mongodb/todoRepository.js';
import { PostgreSQLAuthRepository } from './postgresql/authRepository.js';
import { ensureAuthTable, ensureTodoTable } from './postgresql/schema.js';
import { PostgreSQLTodoRepository } from './postgresql/todoRepository.js';
import { AuthSecurity } from './security.js';

/**
 * What: Build todo and auth adapters for one selected database.
 * When: The composition root starts the application.
 * How: Create shared security, choose one driver, return both ports plus a
 * `close()` function that releases the database connection on shutdown.
 */
export async function createRepositories(settings) {
  const database = settings.selectedDatabase;

  // One shared policy object ensure karta hai ke selected auth adapter same
  // hashing, expiry aur database-bound token rules use kare.
  const security = new AuthSecurity({
    secret: settings.authTokenSecret,
    database,
    tokenExpireMinutes: settings.authTokenExpireMinutes,
    googleClientId: settings.googleClientId,
  });
  const githubOAuth = new GitHubOAuthClient({
    clientId: settings.githubClientId,
    clientSecret: settings.githubClientSecret,
    redirectUri: settings.githubRedirectUri,
  });

  // Har branch matching todo + auth pair return karti hai; mixed databases
  // accidentally wire nahi ho sakte.
  if (database === 'firestore') {
    return createFirestoreRepositories(settings, security, githubOAuth);
  }
  if (database === 'mongodb') {
    return createMongoRepositories(settings, security, githubOAuth);
  }
  return createPostgreSQLRepositories(settings, security, githubOAuth);
}

async function createFirestoreRepositories(settings, security, githubOAuth) {
  // Same authorized client auth aur todo REST requests reuse karte hain.
  const client = new FirestoreRestClient({ credentialFile: settings.firebaseCredentialFile });
  const project = encodeURIComponent(await client.projectId());
  const databaseId = encodeURIComponent(settings.firestoreDatabaseId)
    .replaceAll('%28', '(')
    .replaceAll('%29', ')');
  const documentsUrl = `${settings.firestoreApiUrl.replace(/\/+$/, '')}/projects/${project}/databases/${databaseId}/documents`;
  logStep('Setup', 'Firestore credentials connected.', 'Firestore credentials connect ho gayin.');

  return {
    todoRepository: new FirestoreTodoRepository({
      client,
      documentsUrl,
      userCollection: settings.firestoreUserCollection,
      todoCollection: settings.firestoreTodoCollection,
      pageSize: settings.firestorePageSize,
    }),
    authRepository: new FirestoreAuthRepository({
      client,
      documentsUrl,
      collectionId: settings.firestoreAuthCollection,
      security,
      githubOAuth,
    }),
    close: async () => {},
  };
}

async function createMongoRepositories(settings, security, githubOAuth) {
  const client = new MongoClient(settings.mongodbUri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  // Startup ping invalid URI/service ko first user request se pehle detect karta hai.
  await client.db('admin').command({ ping: 1 });
  const database = client.db(settings.mongodbDatabase);

  return {
    todoRepository: await new MongoTodoRepository({
      collection: database.collection(settings.mongodbTodoCollection),
    }).init(),
    authRepository: await new MongoAuthRepository({
      collection: database.collection(settings.mongodbUserCollection),
      security,
      githubOAuth,
    }).init(),
    close: () => client.close(),
  };
}

async function createPostgreSQLRepositories(settings, security, githubOAuth) {
  // One connection pool is shared by both repositories.
  const pool = new pg.Pool({ connectionString: settings.postgresqlUrl });
  // Beginner setup simple rakhne ke liye missing tables startup par create hoti hain.
  await ensureAuthTable(pool);
  await ensureTodoTable(pool);

  return {
    todoRepository: new PostgreSQLTodoRepository({ pool }),
    authRepository: new PostgreSQLAuthRepository({ pool, security, githubOAuth }),
    close: () => pool.end(),
  };
}
