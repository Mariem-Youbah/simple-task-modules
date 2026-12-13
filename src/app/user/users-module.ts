import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared-module';
import { User } from './user';

@NgModule({
  imports: [SharedModule, User],
  exports: [User],
})
export class UsersModule {}
