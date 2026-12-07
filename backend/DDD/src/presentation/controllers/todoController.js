/**
 * Presentation controllers for todo requests.
 * The owner always comes from the verified token (`req.user`), never the body.
 */

import { createTodoInput, todoActionInput } from '../../application/dto.js';
import { ReminderError } from '../../domain/reminder.js';
import { DomainError, TodoNotFoundError } from '../../domain/todo.js';
import { logStep } from '../../logging.js';
import { HttpError } from '../httpError.js';
import { CreateTodoRequest, parseBody } from '../schemas.js';

export function createTodoController(todoService) {
  return {
    async list(req, res) {
      logStep('Presentation', 'Todo list requested.', 'Todo list mangi gayi.');
      res.json(await todoService.list(req.user.uid));
    },

    async create(req, res) {
      const body = parseBody(CreateTodoRequest, req.body);
      logStep('Presentation', 'Create todo request received.', 'Create todo request mil gayi.');
      try {
        const todo = await todoService.create(createTodoInput({
          title: body.title,
          priority: body.priority,
          ownerUid: req.user.uid,
          ownerEmail: req.user.email,
          dueAt: body.due_at,
          reminderOption: body.reminder_option,
          customReminderAt: body.custom_reminder_at,
        }));
        res.status(201).json(todo);
      } catch (error) {
        if (error instanceof DomainError || error instanceof ReminderError) {
          throw new HttpError(400, error.message);
        }
        throw error;
      }
    },

    async complete(req, res) {
      logStep('Presentation', 'Complete todo request received.', 'Complete todo request mil gayi.');
      try {
        res.json(await todoService.complete(todoActionInput(req.params.todoId, req.user.uid)));
      } catch (error) {
        if (error instanceof TodoNotFoundError) throw new HttpError(404, error.message);
        if (error instanceof DomainError) throw new HttpError(400, error.message);
        throw error;
      }
    },

    async remove(req, res) {
      logStep('Presentation', 'Delete todo request received.', 'Delete todo request mil gayi.');
      try {
        await todoService.delete(todoActionInput(req.params.todoId, req.user.uid));
        res.status(204).end();
      } catch (error) {
        if (error instanceof TodoNotFoundError) throw new HttpError(404, error.message);
        throw error;
      }
    },
  };
}
