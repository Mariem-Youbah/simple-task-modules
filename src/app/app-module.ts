import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { UsersModule } from './user/users-module';
import { TasksModule } from './tasks/tasks-module';
import { App } from './app';
import { Header } from './header/header';

@NgModule({
  declarations: [App, Header],
  imports: [BrowserModule, UsersModule, TasksModule],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}