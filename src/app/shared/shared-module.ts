import { NgModule } from '@angular/core';
import { Card } from './card/card';

@NgModule({
  imports: [Card],   // un élément standalone s'IMPORTE
  exports: [Card],   // et peut être ré-exporté
})
export class SharedModule {}