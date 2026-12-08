import {
  ComponentHost,
  CONTEXT,
  renderFunctionComponent,
  ROOT_NODES,
  addMountFn,
  addUnmountFn,
  createComment,
  setComponentContext,
} from 'jinge';

import { ROUTE_VIEW_DEEP, getRouteViewDeepContext, getRouterCoreContext } from '../core/router';
import { deregisterView, registerView, matchedView, renderView } from '../core/view';

export function RouterView(_: unknown, host: ComponentHost): Node[] {
  const core = getRouterCoreContext(host);
  const viewDeep = getRouteViewDeepContext(host) + 1;
  setComponentContext(host, ROUTE_VIEW_DEEP, viewDeep);
  addUnmountFn(host, () => deregisterView(core, viewDeep));
  if (core.renderInitialView) {
    registerView(core, host, viewDeep);
    const fc = matchedView(core, viewDeep);
    if (fc) {
      const child = new ComponentHost(host[CONTEXT]);
      host[ROOT_NODES].push(child);
      return renderFunctionComponent(child, fc);
    }
  } else {
    addMountFn(host, () => {
      registerView(core, host, viewDeep);
      const fc = matchedView(core, viewDeep);
      if (fc) renderView(host, fc);
    });
  }

  const placeholder = createComment('router-view');
  host[ROOT_NODES].push(placeholder);
  return host[ROOT_NODES] as Node[];
}

// BEGIN_DROP_IN_PRODUCTION
window.__JINGE_HMR__?.registerFunctionComponent(RouterView, 'jinge-router::router-view');
// END_DROP_IN_PRODUCTION
