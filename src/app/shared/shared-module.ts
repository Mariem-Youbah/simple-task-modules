import { NgModule } from '@angular/core';
import { Card } from './card/card';
import { InitialsPipe } from './initials-pipe';

@NgModule({
  imports: [Card, InitialsPipe],
  exports: [Card, InitialsPipe],
})
export class SharedModule {}
