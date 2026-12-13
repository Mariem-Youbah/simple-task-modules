import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared-module';
import { Tasks } from './tasks';
import { Task } from './task/task';
import { NewTask } from './new-task/new-task';

@NgModule({
  imports: [CommonModule, FormsModule, SharedModule, Tasks, Task, NewTask],
  exports: [Tasks],
})
export class TasksModule {}
