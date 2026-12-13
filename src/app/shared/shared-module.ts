import { NgModule } from '@angular/core';
import { Card } from './card/card';
import { InitialsPipe } from './initials-pipe';

@NgModule({
  declarations: [InitialsPipe],
  imports: [Card],
  exports: [Card, InitialsPipe],
})
export class SharedModule {}