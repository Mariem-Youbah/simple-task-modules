import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared-module';
import { User } from './user';

@NgModule({
  declarations: [User],
  imports: [SharedModule],
  exports: [User],
})
export class UsersModule {}