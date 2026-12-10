import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    const userData = this.authService.getTokenData();

    if (!userData?.isAdmin) {
      this.router.navigate(['/']);
      return false;
    } else {
        return true;
    }
  }
}
