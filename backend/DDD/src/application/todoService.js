/**
 * Todo application use cases.
 */

import { TodoItem, TodoNotFoundError } from '../domain/todo.js';
import { logStep } from '../logging.js';
import { todoOutput } from './dto.js';

/**
 * What: Coordinate create, list, complete, and delete workflows.
 * When: Todo HTTP controllers request an application use case.
 * How: Apply domain behavior and persist through the TodoRepository port.
 */
export class TodoService {
  constructor(repository) {
    this.repository = repository;
  }

  /** Validate a new todo through the domain, save it, and return it. */
  async create(data) {
    // Domain entity rule apply karti hai; repository sirf resulting state save karti hai.
    const todo = TodoItem.create({
      title: data.title,
      priority: data.priority,
      ownerUid: data.ownerUid,
      ownerEmail: data.ownerEmail,
      dueAt: data.dueAt,
      reminderOption: data.reminderOption,
      customReminderAt: data.customReminderAt,
    });
    await this.repository.save(todo);
    logStep(
      'Application',
      `Todo ${todo.id} created and saved.`,
      `Todo ${todo.id} create karke save kar diya.`,
    );
    return todoOutput(todo);
  }

  /** Return only todos owned by the authenticated database user. */
  async list(ownerUid) {
    const todos = await this.repository.getByOwner(ownerUid);
    logStep('Application', `Found ${todos.length} todo(s).`, `${todos.length} todo milay.`);
    return todos.map(todoOutput);
  }

  /** Find an owned todo, apply completion, and save it. */
  async complete(data) {
    // Pehle ID + owner se entity read hoti hai, phir entity apna rule apply karti hai.
    const todo = await this.#getTodoOrFail(data);
    todo.complete();
    await this.repository.save(todo);
    logStep('Application', 'Todo completed and saved.', 'Todo complete karke save kar diya.');
    return todoOutput(todo);
  }

  /** Verify todo ownership before deleting it. */
  async delete(data) {
    await this.#getTodoOrFail(data);
    await this.repository.delete(data.todoId, data.ownerUid);
    logStep('Application', 'Todo deleted.', 'Todo delete ho gaya.');
  }

  /** Shared complete/delete ownership check. */
  async #getTodoOrFail(data) {
    // Same helper missing aur doosre user ke todo dono ko safe 404 behavior deta hai.
    const todo = await this.repository.getById(data.todoId, data.ownerUid);
    if (todo === null) {
      throw new TodoNotFoundError('Todo was not found for this user.');
    }
    return todo;
  }
}
