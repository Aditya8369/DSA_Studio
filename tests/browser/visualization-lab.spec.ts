import { expect, test } from "@playwright/test";

test("a guest can filter lessons and try custom algorithm input", async ({
  page,
  viewport,
  isMobile,
}) => {
  await page.goto("/visualizations");
  const lab = page.getByRole("main");
  await expect(lab.getByRole("heading", { name: "Visualization Lab" })).toBeVisible();
  // The theme icon appears when client preferences have been restored after hydration.
  await expect(
    page.getByRole("button", { name: /Switch to (day|night) mode/ }).locator("svg"),
  ).toBeVisible();

  const lessonLink = (name: string) =>
    lab.getByRole("link").filter({ has: page.getByRole("heading", { name, exact: true }) });
  const selectionSort = lessonLink("Selection Sort");
  await expect(selectionSort).toBeVisible();
  await lab.getByRole("combobox", { name: "Topic" }).selectOption("binary-search");
  await expect(selectionSort).toHaveCount(0);
  await lessonLink("Binary Search").click();
  await expect(page).toHaveURL(/\/visualizations\/binary-search$/);

  const player = page.getByRole("region", { name: "Binary Search player" });
  const timeline = player.getByRole("slider", { name: "Step timeline" });
  await expect(timeline).toHaveValue("0");
  await player.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(timeline).toHaveValue("1");
  await expect(player.getByRole("heading", { name: "Compare the midpoint" })).toBeVisible();

  await player.getByRole("button", { name: "Custom input" }).click();
  const input = player.getByRole("textbox");
  const apply = player.getByRole("button", { name: "Apply input" });
  await input.fill("not an array");
  await apply.click();
  await expect(player.getByRole("alert")).toContainText("Use target | sorted values");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(timeline).toHaveValue("1");

  await input.fill("4 | -2, 0, 4, 9");
  await apply.click();
  await expect(player.getByRole("alert")).toHaveCount(0);
  await expect(timeline).toHaveValue("0");
  await expect(player.getByRole("img", { name: /^Array: -2, 0, 4, 9/ })).toBeVisible();

  if (isMobile && viewport) {
    await expect.poll(() => page.evaluate(() => window.innerWidth)).toBe(viewport.width);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(0);
  }
});
