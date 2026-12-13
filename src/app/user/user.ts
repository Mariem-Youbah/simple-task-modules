import { Component, computed, input, output } from '@angular/core';
import { UserData } from '../models';

@Component({
  selector: 'app-user',
  standalone: false,
  templateUrl: './user.html',
  styleUrl: './user.css',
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
