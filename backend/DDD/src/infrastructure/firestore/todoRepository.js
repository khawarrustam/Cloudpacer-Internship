/**
 * Firestore implementation of the TodoRepository port.
 */

import { TodoRepository } from '../../domain/todo.js';
import { logStep } from '../../logging.js';
import { raiseForStatus } from './restClient.js';
import { documentToTodo, todoToDocument } from './todoMapper.js';

/**
 * What: Persist TodoItem entities in Firestore.
 * How: Firestore's authenticated REST API and per-user subcollections
 * (users/{uid}/todos/{todoId}).
 */
export class FirestoreTodoRepository extends TodoRepository {
  constructor({ client, documentsUrl, userCollection, todoCollection, pageSize }) {
    super();
    this.client = client;
    this.documentsUrl = documentsUrl;
    this.userCollection = userCollection;
    this.todoCollection = todoCollection;
    this.pageSize = pageSize;
    // Collection-group query scheduler ko all users ke due reminders deti hai.
    this.runQueryUrl = `${documentsUrl}:runQuery`;
    this.useIndexedReminderQuery = true;
  }

  async save(todo) {
    // PATCH same URL par create ya latest entity state update dono handle karta hai.
    await raiseForStatus(
      await this.client.request('PATCH', this.#documentUrl(todo.ownerUid, todo.id), {
        json: todoToDocument(todo),
      }),
    );
    logStep('Infrastructure', 'Saved todo in Firebase Firestore.', 'Todo Firebase Firestore mein save hua.');
  }

  async getById(todoId, ownerUid) {
    // Owner UID document path ka part hai, so doosre user ka ID same path nahi banata.
    const response = await this.client.request('GET', this.#documentUrl(ownerUid, todoId));
    if (response.status === 404) {
      logStep(
        'Infrastructure',
        'Firebase Firestore did not find the todo.',
        'Firebase Firestore ko todo nahi mila.',
      );
      return null;
    }
    await raiseForStatus(response);
    logStep('Infrastructure', 'Firebase Firestore found the todo.', 'Firebase Firestore ko todo mil gaya.');
    return documentToTodo(await response.json());
  }

  async getByOwner(ownerUid) {
    const documents = [];
    let pageToken = null;
    // nextPageToken loop large collections ka sirf first page read hone se rokta hai.
    do {
      const params = { pageSize: String(this.pageSize) };
      if (pageToken) params.pageToken = pageToken;
      const response = await raiseForStatus(
        await this.client.request('GET', this.#collectionUrl(ownerUid), { params }),
      );
      const data = await response.json();
      documents.push(...(data.documents ?? []));
      pageToken = data.nextPageToken ?? null;
    } while (pageToken);

    logStep(
      'Infrastructure',
      `Firestore returned ${documents.length} todo(s).`,
      `Firestore ne ${documents.length} todo diye.`,
    );
    return documents.map(documentToTodo);
  }

  async getDueReminders(now, limit) {
    const from = [{ collectionId: this.todoCollection, allDescendants: true }];
    // One inequality avoids a custom composite index. Completed/sent
    // filtering happens in JavaScript for this beginner-sized project.
    const indexedQuery = {
      structuredQuery: {
        from,
        where: {
          fieldFilter: {
            field: { fieldPath: 'reminder_at' },
            op: 'LESS_THAN_OR_EQUAL',
            value: { stringValue: now.toISOString() },
          },
        },
      },
    };
    const scanQuery = { structuredQuery: { from } };

    let response = await this.client.request('POST', this.runQueryUrl, {
      json: this.useIndexedReminderQuery ? indexedQuery : scanQuery,
    });
    if (response.status === 400) {
      const body = await response.text();
      if (!body.includes('COLLECTION_GROUP_ASC')) {
        throw new Error(`Firestore reminder query failed: ${body.slice(0, 300)}`);
      }
      // New Firestore projects may not have the collection-group field index
      // yet. Small demo data can still work through one full scan.
      this.useIndexedReminderQuery = false;
      logStep(
        'Infrastructure',
        'Firestore reminder index missing; using collection scan.',
        'Firestore reminder index nahi; collection scan use ho raha hai.',
      );
      response = await this.client.request('POST', this.runQueryUrl, { json: scanQuery });
    }
    await raiseForStatus(response);

    const dueTodos = [];
    for (const result of await response.json()) {
      if (!result.document) continue;
      const todo = documentToTodo(result.document);
      if (todo.reminderIsDue(now)) {
        dueTodos.push(todo);
      }
    }
    dueTodos.sort((a, b) => a.reminder.reminderAt - b.reminder.reminderAt);
    return dueTodos.slice(0, limit);
  }

  async delete(todoId, ownerUid) {
    const response = await this.client.request('DELETE', this.#documentUrl(ownerUid, todoId));
    if (response.status !== 404) {
      await raiseForStatus(response);
    }
    logStep('Infrastructure', 'Deleted todo from Firebase Firestore.', 'Todo Firebase Firestore se delete hua.');
  }

  /** The current user's private todo collection URL. */
  #collectionUrl(ownerUid) {
    const users = encodeURIComponent(this.userCollection);
    const owner = encodeURIComponent(ownerUid);
    const todos = encodeURIComponent(this.todoCollection);
    return `${this.documentsUrl}/${users}/${owner}/${todos}`;
  }

  #documentUrl(ownerUid, todoId) {
    return `${this.#collectionUrl(ownerUid)}/${encodeURIComponent(todoId)}`;
  }
}
