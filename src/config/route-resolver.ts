import { DYNAMIC_ROUTES } from "./dynamic-routes";
import { ROUTE_BY_PATH, type RouteDefinition } from "./route-registry";

export interface RouteMatch {
  route: RouteDefinition;
  params: Record<string, string>;
  isDynamic: boolean;
}

function matchPattern(route: RouteDefinition, pathname: string): Record<string, string> | null {
  const patternSegments = route.path.split("/");
  const pathSegments = pathname.split("/");
  if (patternSegments.length !== pathSegments.length) return null;

  const params: Record<string, string> = {};
  for (let index = 0; index < patternSegments.length; index += 1) {
    const patternSegment = patternSegments[index];
    const pathSegment = pathSegments[index];

    if (patternSegment.startsWith(":")) {
      const name = patternSegment.slice(1);
      if (!pathSegment) return null;
      params[name] = decodeURIComponent(pathSegment);
      continue;
    }

    if (patternSegment !== pathSegment) return null;
  }

  return params;
}

/**
 * Resolves a request path against the static registry first and the recovered
 * dynamic patterns second. When several patterns match, the most literal one
 * wins so `/audits/readiness-reports/:id` beats `/audits/:id/checklists`.
 */
export function resolveRoute(pathname: string): RouteMatch | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  const staticRoute = ROUTE_BY_PATH.get(normalized);
  if (staticRoute) return { route: staticRoute, params: {}, isDynamic: false };

  const candidates = DYNAMIC_ROUTES.filter((route) => !route.isPublic)
    .map((route) => ({
      route,
      params: matchPattern(route, normalized),
      literalCount: route.path.split("/").filter((segment) => !segment.startsWith(":")).length,
    }))
    .filter(
      (
        candidate,
      ): candidate is {
        route: RouteDefinition;
        params: Record<string, string>;
        literalCount: number;
      } => candidate.params !== null,
    )
    .sort((left, right) => right.literalCount - left.literalCount);

  const best = candidates[0];
  if (!best) return null;

  return { route: best.route, params: best.params, isDynamic: true };
}
