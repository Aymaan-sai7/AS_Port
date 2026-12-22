import { ActivatedRouteSnapshot, BaseRouteReuseStrategy } from '@angular/router';

/** '/' و '/projects' نفس صفحة الهوم: متتبنيش من الأول لما تنقل بينهم. */
export class HomeRouteReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    current: ActivatedRouteSnapshot,
  ): boolean {
    if (
      future.routeConfig?.data?.['sharedHome'] &&
      current.routeConfig?.data?.['sharedHome']
    ) {
      return true;
    }
    return super.shouldReuseRoute(future, current);
  }
}
