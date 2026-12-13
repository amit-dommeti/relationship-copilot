import assert from "node:assert/strict";
import { demoState } from "../web/demo.js";

export async function checkSettingsSave(parent, base) {
  const context = await parent
    .context()
    .browser()
    .newContext({
      viewport: { width: 1440, height: 1000 },
    });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const original = window.setInterval;
    window.setInterval = (callback, delay, ...args) => {
      if (delay === 30000) window.settingsRefreshTick = callback;
      return original(callback, delay, ...args);
    };
  });
  const form = () => page.locator("#settings-form");
  const field = (name) => page.locator(`#settings-form [name="${name}"]`);
  const status = () => page.locator("#settings-save-status");
  const save = () =>
    page.getByRole("button", { name: "Save preferences" }).click();
  const settled = () =>
    page.locator('#settings-form[aria-busy="false"]').waitFor();
  const stored = async () =>
    (await (await page.request.get(base + "/api/state")).json()).settings;
  const open = async () => {
    await page.goto(base + "/#settings");
    await page.reload();
    await form().waitFor();
  };
  const hold = async (
    fail = false,
    url = "**/api/settings",
    snapshot = false,
  ) => {
    let release, reached;
    const gate = new Promise((resolve) => (release = resolve));
    const started = new Promise((resolve) => (reached = resolve));
    const requests = [],
      jobs = [];
    const handler = (route) => {
      const job = (async () => {
        requests.push(
          route.request().postData() ? route.request().postDataJSON() : null,
        );
        const response = snapshot ? await route.fetch() : null;
        reached();
        await gate;
        if (fail)
          await route.fulfill({
            status: 503,
            json: { error: "Synthetic save failure" },
          });
        else if (response) await route.fulfill({ response });
        else await route.continue();
      })();
      jobs.push(job);
      return job;
    };
    await page.route(url, handler);
    return {
      release,
      started,
      requests,
      dispose: async () => {
        release();
        for (const job of jobs) await job;
        await page.unroute(url, handler);
      },
    };
  };
  const originalSettings = await stored();
  let originalDemo;
  try {
    await open();
    originalDemo = await page.evaluate(() =>
      localStorage.getItem("rc-demo-v2"),
    );
    const first = await hold();
    try {
      await field("voice").fill("Submitted writing notes");
      await save();
      await first.started;
      await field("voice").fill("Newer writing notes to keep");
      await field("voice").evaluate((el) => el.setSelectionRange(6, 13));
      const saved = page.waitForResponse("**/api/settings");
      first.release();
      await saved;
      await page.waitForFunction(
        () =>
          !document.querySelector('[data-action="submit-settings"]')?.disabled,
      );
      assert.equal(
        await field("voice").inputValue(),
        "Newer writing notes to keep",
      );
      assert.equal(
        await field("voice").evaluate(
          (el) =>
            el === document.activeElement &&
            el.selectionStart === 6 &&
            el.selectionEnd === 13,
        ),
        true,
      );
      assert.equal((await stored()).voice, "Submitted writing notes");
      assert.match(
        await status().textContent(),
        /newer changes still need saving/,
      );
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
        );
        await page.screenshot({
          path: `test-results/preferences-save-${width}.png`,
          fullPage: true,
        });
      }
      await page.setViewportSize({ width: 1440, height: 1000 });
    } finally {
      await first.dispose();
    }
    await save();
    await settled();
    assert.equal((await stored()).voice, "Newer writing notes to keep");

    const pending = await hold();
    try {
      await field("name").fill("Confirmed name");
      await field("weeklyGoal").fill("7");
      await save();
      await pending.started;
      assert.equal(
        await page
          .getByRole("button", { name: "Save preferences" })
          .isDisabled(),
        true,
      );
      await form().evaluate((el) => el.requestSubmit());
      assert.equal(
        await page.evaluate(() => {
          const e = new Event("beforeunload", { cancelable: true });
          window.dispatchEvent(e);
          return e.defaultPrevented;
        }),
        true,
      );
      await page
        .getByRole("button", { name: "Explore demo", exact: true })
        .click();
      assert.match(
        await page.locator("#toast").textContent(),
        /preferences to finish/,
      );
      assert.ok(!page.url().includes("demo=1"));
      await page.getByRole("button", { name: "Restore backup" }).click();
      await page.locator("#import-file").setInputFiles({
        name: "settings-safety.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(
          "First Name,Last Name,Company\nSettings,Import,Test\n",
        ),
      });
      await page.locator('[data-action="confirm-import"]').click();
      assert.match(
        await page.locator("#toast").textContent(),
        /preferences to finish/,
      );
      await page.keyboard.press("Escape");
      await page.locator('nav a[href="#people"]').click();
      await page.locator('nav a[href="#settings"]').click();
      assert.equal(
        await page
          .getByRole("button", { name: "Save preferences" })
          .isDisabled(),
        true,
      );
      await field("voice").fill("Reopened newer voice");
      pending.release();
      await settled();
      assert.equal(pending.requests.length, 1);
      assert.equal(await field("name").inputValue(), "Confirmed name");
      assert.equal(await field("weeklyGoal").inputValue(), "7");
      assert.equal(await field("voice").inputValue(), "Reopened newer voice");
      assert.match(await status().textContent(), /newer changes/);
    } finally {
      await pending.dispose();
    }

    const failure = await hold(true);
    try {
      await save();
      await failure.started;
      await field("voice").fill("Retry these newer notes");
      failure.release();
      await settled();
      assert.match(await status().textContent(), /Save not confirmed/);
      assert.equal(
        await field("voice").inputValue(),
        "Retry these newer notes",
      );
      assert.notEqual((await stored()).voice, "Retry these newer notes");
    } finally {
      await failure.dispose();
    }
    await save();
    await settled();
    await open();
    assert.equal(await field("voice").inputValue(), "Retry these newer notes");

    // Periodic refresh must not redraw a form after focus leaves its inputs.
    await field("voice").fill("Unsaved notes during refresh");
    await page.getByRole("heading", { name: "Make it yours" }).click();
    await page.request.put(base + "/api/settings", {
      headers: { origin: base },
      data: { ...(await stored()), name: "External update" },
    });
    await page.evaluate(() => window.settingsRefreshTick());
    assert.equal(
      await field("voice").inputValue(),
      "Unsaved notes during refresh",
    );

    // A refresh already in flight cannot roll back a newly acknowledged save.
    await page.locator('nav a[href="#people"]').click();
    await page
      .getByRole("heading", { name: "Your people", exact: true })
      .click();
    const refresh = await hold(false, "**/api/state", true);
    try {
      await page.evaluate(() => {
        window.settingsRefreshPromise = window.settingsRefreshTick();
      });
      await refresh.started;
      await page.locator('nav a[href="#settings"]').click();
      await field("voice").fill("Saved ahead of stale refresh");
      await save();
      await settled();
      await field("voice").fill("Typing during stale refresh");
      refresh.release();
      await page.evaluate(() => window.settingsRefreshPromise);
      assert.equal(
        await field("voice").inputValue(),
        "Typing during stale refresh",
      );
      await page.locator('nav a[href="#people"]').click();
      await page.locator('nav a[href="#settings"]').click();
      assert.equal(
        await field("voice").inputValue(),
        "Saved ahead of stale refresh",
      );
    } finally {
      await refresh.dispose();
    }

    // A switch waiting for draft autosave must recheck newer pending preferences.
    const person = await (
      await page.request.post(base + "/api/contacts", {
        headers: { origin: base },
        data: { name: "Preferences Timing Person" },
      })
    ).json();
    await page.goto(base + "/#people");
    await page.reload();
    await page.getByLabel("Search people").fill(person.name);
    await page
      .locator(`[data-action="person"][data-id="${person.id}"]`)
      .click();
    const draft = await hold(false, `**/api/contacts/${person.id}`);
    const preferences = await hold();
    try {
      await page.getByLabel("Message draft").fill("Synthetic pending draft.");
      await draft.started;
      await page.keyboard.press("Escape");
      await page.locator('nav a[href="#settings"]').click();
      await page
        .getByRole("button", { name: "Explore demo", exact: true })
        .click();
      await field("voice").fill("Private preferences during a queued switch");
      await save();
      await preferences.started;
      draft.release();
      await page.waitForFunction(() =>
        document
          .querySelector("#toast")
          ?.textContent.includes("preferences to finish"),
      );
      assert.ok(!page.url().includes("demo=1"));
      preferences.release();
      await settled();
      assert.equal(
        await field("voice").inputValue(),
        "Private preferences during a queued switch",
      );
    } finally {
      await draft.dispose();
      await preferences.dispose();
    }

    const detached = await hold();
    try {
      await save();
      await detached.started;
      await page.locator('nav a[href="#people"]').click();
      await page.getByLabel("Search people").fill("Keep this search");
      const saved = page.waitForResponse("**/api/settings");
      detached.release();
      await saved;
      await page.waitForFunction(() =>
        document
          .querySelector("#toast")
          ?.textContent.includes("Preferences saved"),
      );
      assert.equal(
        await page.getByLabel("Search people").inputValue(),
        "Keep this search",
      );
      assert.equal(
        await page
          .getByLabel("Search people")
          .evaluate((el) => el === document.activeElement),
        true,
      );
    } finally {
      await detached.dispose();
    }

    await open();
    await page.evaluate(() => {
      window.Notification = class {
        static requestPermission() {
          return Promise.resolve("denied");
        }
      };
    });
    await field("notifications").check();
    await save();
    await settled();
    assert.equal(await field("notifications").isChecked(), false);
    assert.equal((await stored()).notifications, false);
    assert.match(await status().textContent(), /notifications aren't allowed/);

    await page.evaluate(
      (seed) => localStorage.setItem("rc-demo-v2", JSON.stringify(seed)),
      {
        ...demoState(),
        settings: {
          name: "Demo owner",
          voice: "Demo baseline",
          weeklyGoal: 3,
          notifications: false,
          lastImportCount: 12,
        },
      },
    );
    await page.goto(base + "/?demo=1#settings");
    await form().waitFor();
    const demoStored = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("rc-demo-v2")));
    const before = await demoStored();
    let writes = 0;
    page.on("request", (request) => {
      if (request.url().includes("/api/") && request.method() !== "GET")
        writes++;
    });
    await page.evaluate(() => {
      window.settingsSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === "rc-demo-v2")
          throw new DOMException(
            "Synthetic quota failure",
            "QuotaExceededError",
          );
        return window.settingsSetItem.call(this, key, value);
      };
    });
    await field("voice").fill("Keep the demo voice");
    await save();
    await settled();
    assert.match(await status().textContent(), /Save not confirmed/);
    assert.equal(await field("voice").inputValue(), "Keep the demo voice");
    assert.deepEqual(await demoStored(), before);
    await page.locator('nav a[href="#people"]').click();
    await page.locator('nav a[href="#settings"]').click();
    assert.equal(await field("voice").inputValue(), "Demo baseline");
    await page.evaluate(() => {
      Storage.prototype.setItem = window.settingsSetItem;
    });
    await field("voice").fill("Keep the demo voice");
    await save();
    await settled();
    await page.reload();
    assert.equal(await field("voice").inputValue(), "Keep the demo voice");
    assert.equal((await demoStored()).settings.lastImportCount, 12);
    assert.equal(writes, 0);
    assert.deepEqual(errors, []);
  } finally {
    await page.request.put(base + "/api/settings", {
      headers: { origin: base },
      data: originalSettings,
    });
    if (originalDemo !== undefined)
      await page.evaluate((value) => {
        if (window.settingsSetItem)
          Storage.prototype.setItem = window.settingsSetItem;
        if (value === null) localStorage.removeItem("rc-demo-v2");
        else localStorage.setItem("rc-demo-v2", value);
      }, originalDemo);
    await context.close();
  }
}
