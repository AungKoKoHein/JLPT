export const studyRoutes = {
  Vocab: "/vocab",
  Grammar: "/grammar",
  Kanji: "/kanji",
  Reading: "/reading",
  "Mock exam": "/mock-exam",
};

export function studyTabFromPath(pathname) {
  const level = levelFromPath(pathname);

  if (level === 'aws') return Object.entries(routesForLevel('aws')).find(([, route]) => route === pathname.replace(/\/+$/, ''))?.[0] || 'Part 1';
  const path = pathname.replace(/^\/n[1234](?=\/|$)/, "").replace(/\/+$/, "") || "/";
  const routes = routesForLevel(level);
  return Object.keys(routes).find((tab) => routes[tab] === `/${level}${path}`) || "Vocab";
}

export function levelFromPath(pathname) {
  if (/^\/n4(?:\/|$)/.test(pathname)) return 'n4';
  if (/^\/n1(?:\/|$)/.test(pathname)) return 'n1';
  if (/^\/aws(?:\/|$)/.test(pathname)) return 'aws';
  return /^\/n2(?:\/|$)/.test(pathname) ? "n2" : "n3";
}
export function routesForLevel(level) {
  if (level === 'n4') return { Vocab: '/n4/vocab', Grammar: '/n4/grammar', Kanji: '/n4/kanji', 'けいs collections': '/n4/forms' };
  if (level === 'n1') return { Vocab: '/n1/vocab', Kanji: '/n1/kanji' };
  if (level === 'aws') return { 'Part 1': '/aws/part-1', 'Part 2': '/aws/part-2', 'Part 3': '/aws/part-3', 'Part 4': '/aws/part-4', 'Service Guide': '/aws/service-guide', 'Architecture Diagrams': '/aws/architecture-diagrams', 'Hands-on Labs': '/aws/hands-on-labs', Practice: '/aws/practice', 'Mock exam': '/aws/mock-exam' };
  if (!["n2", "n3"].includes(level)) throw new Error("Unknown JLPT level");
  const routes = Object.fromEntries(Object.entries(studyRoutes).map(([tab, path]) => [tab, '/' + level + path]));
  if (level === "n3") {
    routes.Listening = "/n3/listening";
    routes.Practice = "/n3/practice";
  }
  return routes;
}
export function contentPathForLevel(level) {
  if (!["n2", "n3"].includes(level)) throw new Error("Unknown JLPT level");
  return level === "n3" ? "jlpt/content" : "jlpt/n2/content";
}
