import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { SharedModule } from './shared/shared-module';
import { TasksModule } from './tasks/tasks-module';
import { App } from './app';
import { Header } from './header/header';
import { User } from './user/user';

@NgModule({
  declarations: [App, Header, User],
  imports: [BrowserModule, SharedModule, TasksModule],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}
