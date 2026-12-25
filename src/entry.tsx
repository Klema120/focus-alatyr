import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./app/App";
export { paths, metadata } from "./data/meta";
export function render(path: string) {
  const base = import.meta.env.BASE_URL;
  return renderToString(
    <StaticRouter location={base + path.slice(1)} basename={base}>
      <App />
    </StaticRouter>,
  );
}
