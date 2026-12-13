import { Component, inject, input } from '@angular/core';
import { TaskData } from '../../models';
import { TasksService } from '../tasks.service';
import { Card } from '../../shared/card/card';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-task',
  templateUrl: './task.html',
  styleUrl: './task.css',
  imports: [Card, DatePipe],
})
export class Task {
  task = input.required<TaskData>();

  private tasksService = inject(TasksService);

  onCompleteTask() {
    this.tasksService.removeTask(this.task().id);
  }
}
