import { Routes } from '@angular/router';
import { NotFoundComponent } from './not-found/not-found.component';
import { AdminPanelComponent } from './admin-panel/admin-panel.component';
import { AuthGuard } from './http-interceptors/auth.guard';
import { AdminAuthGuard } from './http-interceptors/admin-auth.guad';
import { AccountComponent } from './account/account.component';
import { AccountFormComponent } from './account/childrens/account-form/account-form.component';
import { AccountHomeComponent } from './account/childrens/account-home/account-home.component';
import { FormsVerifyComponent } from './admin-panel/childrens/forms-verify/forms-verify.component';
import { AccountCompanyComponent } from './account/childrens/account-company/account-company.component';
import { AccountPlacesComponent } from './account/childrens/account-places/account-places.component';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { HomePlaceComponent } from './home/home-place/home-place.component';
import { AccountPlaceManagementComponent } from './account/childrens/account-places/places-list/account-place-management/account-place-management.component';
import { AccountBookingsComponent } from './account/childrens/account-bookings/account-bookings.component';

export const routes: Routes = [
    { path: '', component: HomeComponent},
    { path: 'login', component: LoginComponent},
    { path: 'register', component: RegisterComponent},
    { 
        path: 'admin-panel', 
        component: AdminPanelComponent, 
        canActivate: [AuthGuard, AdminAuthGuard] ,
        children: [
            {
                path: 'forms-verify',
                component: FormsVerifyComponent
            }
        ]
    },
    { 
        path: 'account', 
        component: AccountComponent, 
        canActivate: [AuthGuard],
        children: [
            {
                path: '',
                component: AccountHomeComponent
            },
            {
                path: 'form',
                component: AccountFormComponent
            },
            {
                path: 'company',
                component: AccountCompanyComponent
            },
            {
                path: 'places',
                component: AccountPlacesComponent
            },
            {
                path: 'place/:id',
                component: AccountPlaceManagementComponent
            },
            {
                path: 'bookings',
                component: AccountBookingsComponent
            }
        ],
    },
    { path: 'place/:id', component: HomePlaceComponent},
    { path: '**', component: NotFoundComponent},
];