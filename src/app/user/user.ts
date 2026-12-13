import { Component, computed, input, output } from '@angular/core';
import { UserData } from '../models';
import { Card } from '../shared/card/card';
import { InitialsPipe } from '../shared/initials-pipe';

@Component({
  selector: 'app-user',
  templateUrl: './user.html',
  styleUrl: './user.css',
  imports: [Card, InitialsPipe],
})
export class User {
  user = input.required<UserData>();
  selected = input(false);
  select = output<string>();

  imagePath = computed(() => 'users/' + this.user().avatar);

  onSelectUser() {
    this.select.emit(this.user().id);
  }
}
