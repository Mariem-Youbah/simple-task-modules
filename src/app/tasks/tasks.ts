import { Component, computed, inject, input, signal } from '@angular/core';
import { TasksService } from './tasks.service';
import { NewTask } from './new-task/new-task';
import { Task } from './task/task';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
  imports: [NewTask, Task],
})
export class Tasks {
  userId = input.required<string>();
  name = input.required<string>();

  isAddingTask = signal(false);

  private tasksService = inject(TasksService);

  selectedUserTasks = computed(() => this.tasksService.getUserTasks(this.userId()));

  onStartAddTask() {
    this.isAddingTask.set(true);
  }

  onCloseAddTask() {
    this.isAddingTask.set(false);
  }
}
