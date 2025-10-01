export interface TaskInput {
  name: string;
  email: string;
  priority?: number;
}

export interface Task {
  id: string;
  name: string;
  email: string;
  priority?: number;
}

const tasks: Record<string, Task> = {};

export function createTask(input: TaskInput): Task {
  // Баг: нет валидации email!
  if (!input.name) throw new Error('Name is required');
  if (!/^\S+@\S+\.\S+$/.test(input.email)) throw new Error('Invalid email');

  const id = Math.random().toString(36).substring(2, 9);
  const task: Task = { id, ...input };
  tasks[id] = task;
  return task;
}

export function updateTask(id: string, updates: Partial<TaskInput>): Task {
  const task = tasks[id];
  if (!task) throw new Error('Task not found');
  Object.assign(task, updates);
  return task;
}
