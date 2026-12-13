import { Component, computed, signal } from '@angular/core';
import { DUMMY_USERS } from './dummy-users';
import { Header } from './header/header';
import { User } from './user/user';
import { Tasks } from './tasks/tasks';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [Header, User, Tasks],
})
export class App {
  users = DUMMY_USERS;

  selectedUserId = signal<string | undefined>(undefined);

  selectedUser = computed(() => this.users.find((user) => user.id === this.selectedUserId()));

  onSelectUser(id: string) {
    this.selectedUserId.set(id);
  }
}
