import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user.model';

const INITIAL_USERS: User[] = [
  { name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin' },
  { name: 'Bob Smith', email: 'bob@example.com', role: 'Editor' },
  { name: 'Carol White', email: 'carol@example.com', role: 'Viewer' },
  { name: 'David Brown', email: 'david@example.com', role: 'Editor' },
  { name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin' },
  { name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer' },
];

@Injectable({ providedIn: 'root' })
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>(INITIAL_USERS);

  readonly users$: Observable<User[]> = this.usersSubject.asObservable();


  addUser(user: User): void {
    const current = this.usersSubject.getValue();
    this.usersSubject.next([...current, user]);
  }
}
