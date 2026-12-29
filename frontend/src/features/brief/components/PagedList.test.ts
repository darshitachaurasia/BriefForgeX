import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { PagedList } from "./PagedList";

function render(items: string[]) {
  return renderToStaticMarkup(
    createElement(PagedList<string>, {
      label: "Questions",
      size: 2,
      items,
      children: (entries) => entries.join(", "),
    }),
  );
}
it("shows the first pair and the full question count", () => {
  const html = render(["First", "Second", "Third"]);
  expect(html).toContain("First, Second");
  expect(html).toContain("1–2 of 3");
  expect(html).not.toContain("Third");
});
it("omits pagination for a short list", () => {
  expect(render(["First", "Second"])).toBe("First, Second");
});
