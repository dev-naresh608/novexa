import { renderToString } from "react-dom/server";
import { Provider } from "react-redux";
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router-dom";

import store from "./app/store.js";
import { ErrorBoundary } from "./components";
import { routes } from "./routes.jsx";

/** HTML of a public page as a guest first sees it. Runs only during the build. */
export async function render(url) {
  const { query, dataRoutes } = createStaticHandler(routes);
  const context = await query(new Request(url));
  return renderToString(
    <Provider store={store}>
      <ErrorBoundary>
        <StaticRouterProvider
          router={createStaticRouter(dataRoutes, context)}
          context={context}
          hydrate={false}
        />
      </ErrorBoundary>
    </Provider>,
  );
}
