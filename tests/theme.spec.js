const { test, expect } = require("@playwright/test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const theme = join(__dirname, "../Glassify");

function schemeTokens(name) {
  const tokens = {};
  let active = false;
  for (const raw of readFileSync(join(theme, "color.ini"), "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    const header = line.match(/^\[(.+)\]$/);
    if (header) {
      active = header[1] === name;
      continue;
    }
    if (!active) continue;
    const entry = line.match(/^([\w-]+)\s*=\s*([a-f\d]{6})$/i);
    if (entry) tokens[entry[1]] = entry[2].toLowerCase();
  }
  return tokens;
}

const schemeNames = Array.from(readFileSync(join(theme, "color.ini"), "utf8").matchAll(/^\[(.+)\]$/gm), (match) => match[1]);
const lightSchemes = new Set([
  "Pure White",
  "Grok Day", "GitHub", "Nord Light", "Catppuccin Latte", "Rose Pine Dawn",
  "Apple System Colors Light", "Atom One Light", "GitHub Light Default", "Flexoki Light",
  "Gruvbox Light", "iTerm2 Solarized Light",
  "AnuPpuccin Material Mint", "Ayu Light", "Bamboo Light", "Bearded Milkshake Blueberry",
  "Bearded Milkshake Raspberry", "Blue Topaz Lilac", "Border Mint", "Bubble Space Cotton Candy Pink",
  "Dayfox", "Dune 1", "Edge Light", "Everforest Light Soft",
  "Evergarden Summer", "Fancy-a-Story Art Deco", "Horizon Bright", "Iceberg Light",
  "ITS DnD", "Kanagawa Lotus", "Light Owl", "Maple Light",
  "Melange Light", "Mini Spring", "Modus Operandi Tinted", "No Clown Fiesta Light",
  "Noctis Hibernus", "Noctis Lilac", "OneNord Light", "Ono Sendai",
  "Origami Umbra", "Primary", "Prism Periwinkle", "Rainglow Gloom",
  "Rainglow Hyrule", "Rainglow Rebellion", "Soft Era", "TokyoNight Day",
  "Typomagical Ficus Ruby", "Ukiyo", "Vitesse Light", "Wyrd",
]);

function schemeVars(name) {
  return Object.entries(schemeTokens(name))
    .map(([key, value]) => {
      const rgb = value.match(/../g).map((pair) => parseInt(pair, 16));
      return `--spice-${key}:#${value};--spice-rgb-${key}:${rgb};`;
    })
    .join("");
}

async function setScheme(page, name) {
  await connect(page);
  await page.evaluate((color_scheme) => { window.Spicetify.Config = { color_scheme }; }, name);
  await page.addStyleTag({ content: `:root{${schemeVars(name)}}` });
}

const playback =
  '<div class="playback-bar"><div class="progress-bar"><div class="x-progressBar-fillColor"></div></div><input type="range" max="240000" value="1000"></div>';
const controls = `<div class="main-nowPlayingBar-nowPlayingBar" style="height:60px"><div class="main-nowPlayingBar-center">${playback}</div></div>`;
const shell = `<div class="Root__top-container">
  <div class="Root__globalNav"><div class="main-globalNav-historyButtons"></div></div>
  <div class="Root__nav-bar" style="width:72px"><div class="main-yourLibraryX-headerIsCollapsed"></div></div>
  <div class="Root__main-view">${playback}</div>
  <div class="Root__now-playing-bar">${controls}</div>
</div>`;
const bar = ".main-nowPlayingBar-nowPlayingBar";
const mode = ".glass-player-mode";

// A private origin keeps the theme's persisted settings away from Spotify.
test.beforeEach(async ({ page }) => {
  await page.route("http://glassify.test/", (route) =>
    route.fulfill({ contentType: "text/html", body: `<!doctype html>${shell}` }),
  );
  await page.route("http://glassify.test/spicetify-config.json", (route) => route.fulfill({ status: 404 }));
  await page.goto("http://glassify.test/");
  await page.addStyleTag({ content: "* { box-sizing: border-box } body { margin: 0 }" });
  await page.addStyleTag({ path: join(theme, "user.css") });
});

async function connect(page) {
  await page.evaluate(() => {
    const routes = new Set();
    window.navigate = (pathname) => routes.forEach((fn) => fn({ pathname }));
    window.Spicetify = {
      Platform: {
        PlayerAPI: { getState: () => ({ isPaused: false }) },
        History: {
          location: { pathname: "/" },
          listen(fn) {
            routes.add(fn);
            return () => routes.delete(fn);
          },
        },
      },
      Player: Object.assign(new EventTarget(), {
        formatTime: (ms) => `${ms / 1000}s`,
      }),
    };
  });
}

async function start(page) {
  await connect(page);
  await page.addScriptTag({ path: join(theme, "theme.js") });
}

test("late Spotify APIs, two progress bars and a replacement player", async ({ page }) => {
  await page.addScriptTag({ path: join(theme, "theme.js") });
  await connect(page);
  await expect(page.locator(mode)).toHaveCount(1);
  await expect(page.locator(".Root__main-view .prog-tooltip")).toHaveCount(0);
  await expect(page.locator(".Root__main-view .playback-bar")).toHaveCSS("position", "static");
  await page.locator(`${bar} .playback-bar`).hover();
  await expect(page.locator(".prog-tooltip")).toHaveText("1s / 240s");
  await page.locator(`${bar} input`).evaluate((e) => {
    e.step = "15000";
    e.setAttribute("value", "17000");
  });
  await expect(page.locator(".prog-tooltip")).toHaveText("17s / 240s");
  for (const state of ["auto", "compact"]) {
    await page.locator(mode).click();
    await expect(page.locator(bar)).toHaveAttribute("data-player-mode", state);
  }
  await page.locator(bar).evaluate((e, html) => {
    e.outerHTML = html;
  }, controls);
  await expect(page.locator(bar)).toHaveAttribute("data-player-mode", "compact");
  await expect(page.locator(`${bar} .prog-tooltip`)).toHaveCount(1);
  await expect(page.locator(`${bar} .playback-bar`)).toHaveCSS("width", "1280px");
  await page.locator(mode).click();
  await expect(page.locator(bar)).toHaveAttribute("data-player-mode", "fixed");
});

test("navigation still hides the library after the toolbar is rebuilt", async ({ page }) => {
  await start(page);
  await page.locator(".main-globalNav-historyButtons").evaluate((e) => e.replaceWith(e.cloneNode(false)));
  for (const type of ["playlist", "album", "artist"]) {
    await page.evaluate((type) => window.navigate(`/${type}/123`), type);
    await expect(page.locator(".Root__nav-bar")).toHaveJSProperty("hidden", true);
    await page.locator(".glass-library-toggle").click();
    await expect(page.locator(".Root__nav-bar")).toHaveJSProperty("hidden", false);
  }
});

const volumeGroup = `<div class="main-nowPlayingBar-right"><div class="volume-bar">
  <button data-testid="volume-bar-toggle-mute-button"></button>
  <div class="volume-bar__slider-container"><input type="range" max="1" step="0.1" value="0.423"></div>
</div></div>`;

async function startVolume(page, preferred = "compact") {
  await setScheme(page, "Pure White");
  await page.evaluate(mode => {
    localStorage.setItem("glassify:player-mode", mode);
    window.volumeChanges = [];
    Spicetify.Player.setVolume = value => window.volumeChanges.push(value);
  }, preferred);
  await page.locator(bar).evaluate(el => {
    el.insertAdjacentHTML("afterbegin", '<div class="main-nowPlayingBar-left"><a data-testid="context-item-link">Kaiju</a></div>');
    el.querySelector(".main-nowPlayingBar-center").insertAdjacentHTML("afterbegin",
      '<div class="player-controls__buttons" style="text-align:center"><button id="play">Play</button></div>');
  });
  await page.addScriptTag({ path: join(theme, "theme.js") });
}

const recommendationButtons = `<button aria-label="Remove recommendation">−</button><button aria-label="Add recommendation">+</button>`;

test("compact volume stays separate from native corner actions aligned with Play and cinema", async ({ page }, info) => {
  await startVolume(page);
  await page.locator(bar).evaluate((player, volume) => {
    player.insertAdjacentHTML("beforeend", volume);
    player.querySelector(".main-nowPlayingBar-left").insertAdjacentHTML("beforeend", `
      <div class="main-nowPlayingWidget-actionButtonWrapper">
        <button role="switch" aria-checked="false" aria-label="Hide in this playlist">Hide</button>
        <button aria-checked="false" aria-label="Save"><span>+</span></button>
      </div>`);
    player.querySelector(".main-nowPlayingBar-right").insertAdjacentHTML("beforeend",
      '<div class="main-nowPlayingBar-extraControls"><button data-testid="lyrics-button">L</button><button data-testid="pip-toggle-button">PiP</button></div>');
    player.querySelector("#play").insertAdjacentHTML("beforebegin", `
      <div class="player-controls__left" style="position:absolute">
        <button aria-label="Shuffle" aria-disabled="false">S</button>
      </div>`);
    document.querySelector(".Root__top-container").insertAdjacentHTML("afterbegin", `
      <section><header style="--header-text-color:white">
        <div>Track</div><div><button aria-haspopup="menu">M</button><button>F</button><button>X</button></div>
      </header><div class="over-cinema-scroll"></div></section>`);
    window.clicked = [];
    player.onclick = e => clicked.push(e.target.closest("button")?.dataset.glassAction);
    player.querySelector('[aria-label="Save"]').onclick = ({ currentTarget }) => {
      const saved = currentTarget.getAttribute("aria-checked") !== "true";
      currentTarget.setAttribute("aria-checked", String(saved));
      currentTarget.previousElementSibling.toggleAttribute("data-feedback-curated", saved);
    };
  }, volumeGroup);
  const player = page.locator(bar);
  const shuffle = page.getByLabel("Shuffle");
  const buttons = [page.getByTestId("pip-toggle-button"), page.getByTestId("lyrics-button"), page.getByLabel("Save")];
  const center = async el => {
    const b = await el.boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  for (const width of [1280, 480]) {
    await page.setViewportSize({ width, height: 640 });
    await page.locator("#play").hover();
    for (const button of buttons) await expect(button).toHaveCSS("opacity", "0");
    await page.mouse.move(width - 6, 610);
    await expect(player.locator(".glass-compact-volume")).toHaveCSS("opacity", "0");
    await expect(player.getByLabel("Hide in this playlist")).toBeHidden();
    for (const action of [shuffle, buttons[0], buttons[1]]) {
      await expect(action).toHaveCSS("filter", "none");
      await expect(action).toHaveCSS("color", "rgb(0, 0, 0)");
    }
    const [, y] = await center(page.locator("#play"));
    for (const [i, button] of buttons.entries()) {
      await expect(button).toHaveCSS("opacity", "1");
      const [tx] = await center(page.locator("header button").nth(i));
      expect(await center(button)).toEqual([tx, y]);
      await button.click();
    }
    await page.mouse.move(6, 610);
    await expect(shuffle).toHaveCSS("opacity", "1");
    if (width === 480) await page.screenshot({ path: info.outputPath("corners.png"), clip: { x: 0, y: 560, width, height: 80 } });
    expect(await center(shuffle)).toEqual([width - (await center(buttons[2]))[0], y]);
    await shuffle.click();
    await expect(buttons[2]).toHaveAttribute("aria-checked", String(width === 1280));
    await expect(buttons[2]).toBeVisible();
    await page.mouse.move(width - 4, 638);
    await expect(player.locator(".prog-tooltip")).toHaveCSS("opacity", "1");
    await expect(buttons[0]).toHaveCSS("opacity", "0");
  }
  expect(await page.evaluate(() => clicked)).toEqual(["mini", "lyrics", "save", "shuffle", "mini", "lyrics", "save", "shuffle"]);
  await buttons[1].evaluate(b => b.replaceWith(b.cloneNode(true)));
  await page.mouse.move(10, 10);
  await page.keyboard.press("Tab");
  await buttons[1].focus();
  await expect(buttons[0]).toHaveCSS("opacity", "1");
  const slot = await center(buttons[0]);
  await page.locator(".over-cinema-scroll").evaluate(el => el.remove());
  await expect(buttons[0]).toBeHidden();
  expect(await center(shuffle)).toEqual(slot);
  const shell = page.locator(".Root__top-container");
  await shell.evaluate(el => el.insertAdjacentHTML("beforeend", '<section class="yoaS9L1JP71xc7tqUzHg" aria-hidden="false"></section>'));
  await expect(buttons[0]).toBeVisible();
  await shell.locator(".yoaS9L1JP71xc7tqUzHg").evaluate(el => el.setAttribute("aria-hidden", "true"));
  await expect(buttons[0]).toBeHidden();
  await shell.evaluate(el => el.insertAdjacentHTML("beforeend", '<div id="lyrics-cinema"></div>'));
  await expect(buttons[0]).toBeVisible();
  await page.locator(mode).click();
  await expect(player.locator("[data-glass-action]")).toHaveCount(0);
  await expect(buttons[2]).toBeVisible();
});

test("compact Smart Shuffle exposes Add, never Remove, when Spotify replaces the saved track", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 640 });
  await startVolume(page);
  const left = page.locator(".main-nowPlayingBar-left");
  await left.evaluate(el => el.insertAdjacentHTML("beforeend",
    '<div class="main-nowPlayingWidget-actionButtonWrapper"><button aria-checked="true">Saved</button></div>'));
  const group = left.locator(".main-nowPlayingWidget-actionButtonWrapper");
  await group.evaluate((el, html) => {
    el.innerHTML = html;
    el.onclick = event => window.selectedAction = event.target.ariaLabel;
  }, recommendationButtons);
  await page.mouse.move(1270, 610);
  const add = group.getByLabel("Add recommendation");
  await expect(add).toHaveCSS("opacity", "1");
  await expect(group.getByLabel("Remove recommendation")).toBeHidden();
  await add.click();
  expect(await page.evaluate(() => window.selectedAction)).toBe("Add recommendation");
  await group.evaluate(el => el.innerHTML = '<button aria-checked="false">Save</button>');
  await expect(group.getByText("Save")).toHaveCSS("opacity", "1");
});

test("compact volume replaces the caption without moving Play or stealing the bottom seek bar", async ({ page }) => {
  await startVolume(page);
  const player = page.locator(bar);
  const caption = player.locator(".glass-track-caption");
  const slider = player.getByRole("slider", { name: "Volume" });
  const control = player.locator(".glass-compact-volume");
  const play = page.locator("#play");
  await expect(caption).toHaveText("Kaiju");
  const before = await play.boundingBox();
  const dot = await page.locator(mode).boundingBox();
  const title = await caption.boundingBox();
  await player.evaluate((el, html) => el.insertAdjacentHTML("beforeend", html), volumeGroup);
  await expect(control).toHaveCSS("opacity", "0");
  await expect(control).toHaveCSS("pointer-events", "none");
  await play.hover();
  await expect(caption).toBeHidden();
  await expect(control).toHaveCSS("opacity", "1");
  await expect(control).toHaveText("42%");
  expect(await play.boundingBox()).toEqual(before);
  expect(await page.locator(mode).boundingBox()).toEqual(dot);
  const box = await slider.boundingBox();
  const y = box.y + box.height / 2;
  expect(box.x + box.width / 2).toBeCloseTo(before.x + before.width / 2, 0);
  expect(y).toBeCloseTo(title.y + title.height / 2, 0);
  expect(await control.evaluate(el => getComputedStyle(el, "::before").content)).toBe('"Vol"');
  const last = () => page.evaluate(() => window.volumeChanges.at(-1));
  await page.mouse.move(box.x + box.width / 2, y, { steps: 8 });
  await page.mouse.down();
  expect(await last()).toBeCloseTo(0.5, 1);
  await page.mouse.move(box.x - 40, y);
  expect(await last()).toBe(0);
  await page.mouse.move(box.x + box.width + 80, y);
  expect(await last()).toBe(1);
  await expect(control).toHaveText("100%");
  await page.mouse.up();
  await expect(caption).toBeVisible();
  const seek = player.locator(".playback-bar");
  await expect(seek.locator("input")).toHaveValue("1000");
  const { width, height } = page.viewportSize();
  for (const x of [5, width / 2, width - 5]) {
    await page.mouse.move(x, height - 3);
    await expect(player.locator(".prog-tooltip")).toHaveCSS("opacity", "1");
    await expect(control).toHaveCSS("opacity", "0");
  }
  await page.mouse.move(10, 10);
  await page.locator(mode).focus();
  await page.keyboard.press("Tab");
  await expect(slider).toBeFocused();
  await expect(control).toHaveCSS("opacity", "1");
  await page.keyboard.press("ArrowLeft");
  expect(await last()).toBe(0.99);
  const changes = await page.evaluate(() => window.volumeChanges);
  await player.locator(".volume-bar input").evaluate(el => el.setAttribute("value", "0.65"));
  await expect(slider).toHaveAttribute("aria-valuetext", "65%");
  expect(await page.evaluate(() => window.volumeChanges)).toEqual(changes);
});

test("compact volume follows device availability, replacements and temporary library mode", async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 640 });
  await startVolume(page, "auto");
  const player = page.locator(bar);
  const control = player.locator(".glass-compact-volume");
  const side = page.locator(".Root__nav-bar");
  await player.evaluate((el, html) => el.insertAdjacentHTML("beforeend", html), volumeGroup);
  await expect(control).toHaveCount(0);
  await side.evaluate(el => { el.style.width = "280px"; });
  await expect(control).toHaveText("42%");
  await page.locator("#play").hover();
  const mute = player.getByTestId("volume-bar-toggle-mute-button");
  await mute.evaluate(el => { el.disabled = true; });
  await expect(control).toBeHidden();
  await expect(player.locator(".glass-track-caption")).toBeVisible();
  await mute.evaluate(el => { el.disabled = false; });
  await expect(control).toHaveCSS("opacity", "1");
  const native = player.locator(".volume-bar input");
  await native.evaluate(el => { el.outerHTML = '<input type="range" max="1" value="0">'; });
  await expect(control).toHaveText("0%");
  await native.evaluate(el => el.remove());
  await expect(control).toHaveCount(0);
  await expect(player.locator(".glass-track-caption")).toBeVisible();
  await player.evaluate((el, html) => { el.outerHTML = html; }, controls);
  await player.evaluate((el, html) => el.insertAdjacentHTML("beforeend", html), volumeGroup);
  await expect(control).toHaveText("42%");
  await side.evaluate(el => { el.style.width = "72px"; });
  await expect(player).toHaveAttribute("data-player-mode", "auto");
  await expect(control).toHaveCount(0);
  await expect(native).toBeVisible();
  await page.locator(mode).click();
  await expect(control).toHaveCount(1);
  await page.locator(mode).click();
  await expect(player).toHaveAttribute("data-player-mode", "fixed");
  await expect(control).toHaveCount(0);
  expect(await page.evaluate(() => window.volumeChanges)).toEqual([]);
});

test("compact volume leaves the caption available without a volume API", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("glassify:player-mode", "compact"));
  await page.locator(bar).evaluate((el, html) => el.insertAdjacentHTML("beforeend", html +
    '<div class="main-nowPlayingBar-left"><a data-testid="context-item-link">Kaiju</a></div>'), volumeGroup);
  await start(page);
  await page.locator(bar).hover();
  await expect(page.locator(".glass-track-caption")).toBeVisible();
  await expect(page.locator(".glass-compact-volume")).toHaveCount(0);
});

test("compact color follows a late preview and clears on removal", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("glassify:player-mode", "compact"));
  await start(page);
  await page
    .locator(".Root__top-container")
    .evaluate((root) =>
      root.insertAdjacentHTML(
        "beforeend",
        '<aside class="Root__right-sidebar"><div data-npv-root><div data-testid="lyrics-npv-section" style="--lyrics-color-background:red"></div></div></aside>',
      ),
    );
  const preview = page.getByTestId("lyrics-npv-section");
  const color = () => page.locator(bar).evaluate((e) => e.style.getPropertyValue("--preview-color"));
  expect(await color()).toBe("red");
  await preview.evaluate((e) => e.style.setProperty("--lyrics-color-background", "blue"));
  expect(await color()).toBe("blue");
  await preview.evaluate((e) => e.remove());
  expect(await color()).toBe("");
});

test("monochrome palettes ignore song colors in lyrics and compact controls until switched back", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("glassify:player-mode", "compact"));
  await loadAppearance(page);
  await page.locator(".Root__top-container").evaluate(root => {
    const colors = "--lyrics-color-background:red;--lyrics-color-active:#777777;--lyrics-color-inactive:#888888;--lyrics-color-passed:#999999;--lyrics-color-messaging:pink";
    root.insertAdjacentHTML("beforeend", `
      <aside class="Root__right-sidebar"><div data-npv-root><div data-testid="lyrics-npv-section" style="${colors}">Sidebar</div></div></aside>
      <section data-testid="lyrics-container" style="${colors}">Page</section>
      <div id="lyrics-cinema"><div style="${colors}">Cinema</div></div>`);
  });
  const preview = page.getByTestId("lyrics-npv-section");
  const player = page.locator(bar);
  await chooseAppearance(page, "Glass Dark");
  await expect(player).toHaveCSS("--preview-color", "red");
  for (const [name, background, text] of [["OLED Black", "#000000", "#ffffff"], ["Pure White", "#ffffff", "#000000"]]) {
    await chooseAppearance(page, name);
    for (const token of Object.values(schemeTokens(name))) expect(token).toMatch(/^([0-9a-f]{2})\1\1$/);
    await preview.evaluate(el => el.style.setProperty("--lyrics-color-background", "blue"));
    await expect(player).toHaveCSS("--preview-color", "");
    expect(await player.evaluate(el => getComputedStyle(el, "::before").getPropertyValue("--shade").trim())).toBe(background);
    for (const surface of [preview, page.getByTestId("lyrics-container"), page.locator("#lyrics-cinema > div")]) {
      await expect(surface).toHaveCSS("--lyrics-color-background", background);
      await expect(surface).toHaveCSS("--lyrics-color-active", text);
      await expect(surface).toHaveCSS("--lyrics-color-messaging", text);
      await expect(surface).toHaveCSS("--lyrics-color-inactive", /72%/);
      await expect(surface).toHaveCSS("--lyrics-color-passed", /45%/);
    }
  }
  await chooseAppearance(page, "Glass Dark");
  await expect(player).toHaveCSS("--preview-color", "blue");
  await expect(preview).toHaveCSS("--lyrics-color-active", "#ffffff");
});

test("dynamic themes build a tonal ladder from the album and refresh on song change", async ({ page }) => {
  await loadAppearance(page);
  await page.evaluate(() => {
    Spicetify.Player.data = { item: { uri: "spotify:track:a" } };
    Spicetify.colorExtractor = async () => ({ DARK_VIBRANT: "#b0483a" });
    document.body.insertAdjacentHTML("beforeend",
      '<section data-testid="lyrics-container" style="--lyrics-color-background:red;--lyrics-color-active:#ffaa33">Lyrics</section>' +
      '<div id="cinema-art" style="--cinema-mode-bg-color-from:black;--cinema-mode-bg-image:url(x.png)"></div>');
  });
  const lum = (hex) => {
    const [r, g, b] = hex.match(/../g).map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const token = (name) => page.evaluate((n) =>
    getComputedStyle(document.documentElement).getPropertyValue("--spice-" + n).trim().replace("#", ""), name);
  await chooseAppearance(page, "Dynamic Dark");
  await expect(page.locator("html")).toHaveAttribute("data-glass-dynamic", "dark");
  await expect(page.locator("html")).not.toHaveAttribute("data-glass-light");
  await expect.poll(() => token("main")).not.toBe("000000");
  const dark = [await token("main"), await token("card"), await token("highlight"), await token("selected-row")];
  expect(dark.map(lum)).toEqual([...dark.map(lum)].sort((a, b) => a - b));
  expect(lum(dark[0])).toBeLessThan(0.2);
  expect(lum(await token("text"))).toBeGreaterThan(0.8);
  await expect(page.locator('[data-testid="lyrics-container"]')).toHaveCSS("background-image", /linear-gradient/);
  await expect(page.locator('[data-testid="lyrics-container"]')).toHaveCSS("--lyrics-color-active", "#" + await token("text"));
  const art = await page.locator("#cinema-art").evaluate((e) => {
    const s = getComputedStyle(e);
    return [s.getPropertyValue("--cinema-mode-bg-color-from").trim(), s.getPropertyValue("--cinema-mode-bg-color-to").trim()];
  });
  expect(art[0]).not.toBe(art[1]);
  await chooseAppearance(page, "Dynamic Light");
  await expect(page.locator("html")).toHaveAttribute("data-glass-dynamic", "light");
  await expect(page.locator("html")).toHaveAttribute("data-glass-light", "");
  await expect.poll(async () => lum(await token("main"))).toBeGreaterThan(0.8);
  await page.evaluate(() => {
    Spicetify.Player.data = { item: { uri: "spotify:track:b" } };
    Spicetify.colorExtractor = async () => ({ DARK_VIBRANT: "#2a6db0" });
    Spicetify.Player.dispatchEvent(new Event("songchange"));
  });
  await expect.poll(async () => {
    const [r, g, b] = (await token("main")).match(/../g).map((v) => parseInt(v, 16));
    return b > r;
  }).toBe(true);
  await page.reload();
  await loadAppearance(page);
  await expect(page.locator("html")).toHaveAttribute("data-glass-dynamic", "light");
  await chooseAppearance(page, "Glass Dark");
  await expect(page.locator("html")).not.toHaveAttribute("data-glass-dynamic");
});

test("dynamic themes share pending extraction, ignore stale results and retry missing colors", async ({ page }) => {
  await loadAppearance(page);
  await page.evaluate(() => {
    Spicetify.Player.data = { item: { uri: "spotify:track:a" } };
    window.change = (id) => {
      Spicetify.Player.data.item.uri = `spotify:track:${id}`;
      Spicetify.Player.dispatchEvent(new Event("songchange"));
    };
    window.requests = 0;
    Spicetify.colorExtractor = (uri) => {
      if (uri.endsWith(":a")) {
        window.requests++;
        return new Promise((resolve) => { window.finish = resolve; });
      }
      if (uri.endsWith(":b")) return { VIBRANT: "#0044ff" };
      return null;
    };
  });
  await chooseAppearance(page, "Dynamic Dark");
  await page.evaluate(() => { change("a"); change("b"); });
  expect(await page.evaluate(() => window.requests)).toBe(1);
  const main = () => page.locator("html").evaluate(el => el.style.getPropertyValue("--spice-main"));
  const blue = await main();
  expect(blue).toMatch(/^#[0-9a-f]{6}$/);
  await page.evaluate(() => window.finish({ VIBRANT: "#ff4400" }));
  expect(await main()).toBe(blue);
  await page.evaluate(() => change("c"));
  await page.evaluate(() => {
    Spicetify.colorExtractor = () => ({ VIBRANT: "#0044ff" });
    change("c");
  });
  expect(await main()).toBe(blue);
  await chooseAppearance(page, "Glass Dark");
  expect(await main()).toBe("");
  await chooseAppearance(page, "Dynamic Dark");
  expect(await main()).toBe(blue);
});

test("normal progress keeps fractional position and refreshes duration within a second", async ({ page }) => {
  await start(page);
  await page.locator(`${bar} .playback-bar`).hover();
  const range = page.locator(`${bar} input`);
  const tip = page.locator(".prog-tooltip");
  await range.evaluate(el => el.setAttribute("value", "1500"));
  await expect(tip).toHaveCSS("--progress", "0.625%");
  await range.evaluate(el => { el.max = "120000"; el.setAttribute("value", "2000"); });
  await expect(tip).toHaveText("2s / 120s");
  await range.evaluate(el => { el.max = "100000"; });
  await expect(tip).toHaveText("2s / 100s");
  await expect(tip).toHaveCSS("--progress", "2%");
  await range.evaluate(el => { el.max = "0"; });
  await expect(tip).toHaveCSS("--progress", "0%");
});

test("only normal progress animates, not seeks or track changes", async ({ page }) => {
  await start(page);
  const fill = page.locator(`${bar} .x-progressBar-fillColor`);
  const seek = (value) =>
    page.locator(`${bar} input`).evaluate((el, value) => el.setAttribute("value", value), value);
  await seek(16000);
  await expect(fill).toHaveCSS("transition-duration", "0s");
  await seek(16100);
  await expect(fill).toHaveCSS("transition-duration", "1s");
  await seek(1000);
  await expect(fill).toHaveCSS("transition-duration", "0s");
  await seek(1100);
  await page.evaluate(() => Spicetify.Player.dispatchEvent(new Event("songchange")));
  await expect(fill).toHaveCSS("transition-duration", "0s");
});

test("podcast Play stays centered between the seek buttons in a narrow window", async ({ page }) => {
  await page.setViewportSize({ width: 790, height: 620 });
  await page.addStyleTag({ content: ".player-controls__buttons button{width:32px;height:32px}" });
  await page.locator(bar).evaluate((el) => {
    el.insertAdjacentHTML("afterbegin", '<div class="main-nowPlayingBar-left"></div>');
    el.insertAdjacentHTML("beforeend", '<div class="main-nowPlayingBar-right"></div>');
  });
  await page.locator(".main-nowPlayingBar-center").evaluate((el) =>
    el.insertAdjacentHTML(
      "afterbegin",
      `
    <div class="player-controls__buttons">
      <div class="player-controls__left"><button></button><button></button><button data-testid="control-button-seek-back-15"></button></div>
      <button id="play"></button>
      <div class="player-controls__right"><button id="skip"></button><button></button><button style="width:48px"></button></div>
    </div>`,
    ),
  );
  await start(page);
  const play = await page.locator("#play").boundingBox();
  const prev = await page.getByTestId("control-button-seek-back-15").boundingBox();
  const next = await page.locator("#skip").boundingBox();
  expect(play.x + play.width / 2).toBeCloseTo(395, 0);
  expect(prev.x + prev.width).toBeLessThan(play.x);
  expect(next.x).toBeGreaterThan(play.x + play.width);
});

test("missing APIs stop retrying after 30 seconds", async ({ page }) => {
  await page.clock.install();
  await page.addScriptTag({ path: join(theme, "theme.js") });
  await page.clock.runFor(31000);
  await connect(page);
  await page.clock.runFor(3000);
  await expect(page.locator(mode)).toHaveCount(0);
});

test("artist bios and media captions have contrast only on artwork", async ({ page }) => {
  await page.evaluate(() => {
    document.querySelector(".Root__main-view").innerHTML = `
      <section data-testid="artist-page">
        <button style="background-image: url('/artist.jpg')"><div data-encore-id="text">Bio</div></button>
        <button><div data-encore-id="text">Plain bio</div></button>
        <div class="encore-over-media-set"><h2 data-encore-id="text">Caption</h2></div>
      </section>`;
  });
  for (const label of ["Bio", "Caption"]) {
    const text = page.getByText(label, { exact: true });
    await expect(text).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(text).not.toHaveCSS("text-shadow", "none");
  }
  await expect(page.getByText("Plain bio")).toHaveCSS("text-shadow", "none");
});

for (const type of ["album", "playlist", "editable playlist"]) {
  test(`${type} uses the theme color without a banner`, async ({ page }, info) => {
    await loadAppearance(page);
    const editable = type === "editable playlist";
    const pageId = type === "album" ? "album-page" : "playlist-page";
    const actions = `<div class="main-actionBar-ActionBarContainer" style="height:86px;background:red">
      <div class="main-actionBar-ActionBarRow"><button>Shuffle</button></div>
    </div>`;
    const wash = `<div class="${editable ? "rRzDzkFoPB1jsHaUjsDT" : "main-actionBarBackground-background"}" style="background:red"></div>`;
    await page.locator(".Root__main-view").evaluate((el, html) => {
      document.body.classList.add("global-nav");
      el.innerHTML = html;
    }, `<div class="main-view-container"><section data-testid="${pageId}">
      <div data-testid="entity-header" style="height:212px;background:red">
        <div class="${editable ? "A0hGajCN2_Y1J_AjxSJh" : "main-entityHeader-backgroundColor"}" style="background:linear-gradient(red,blue)"></div>
        <button class="main-entityHeader-imageContainer"><img width="120" height="120"></button>
        <div class="main-entityHeader-headerText"><h1>Title</h1></div>
      </div>
      ${type === "album" ? wash + actions : `<div style="background:red">${wash}${actions}</div>`}
      <section>Tracks</section>
    </section></div>`);
    const header = page.getByTestId("entity-header");
    const cover = header.locator("img");
    for (const color of ["red", "blue"]) {
      await cover.evaluate(async (img, fill) => {
        img.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${fill}"/></svg>`);
        await img.decode();
      }, color);
      expect(await header.evaluate(el => getComputedStyle(el, "::before").backgroundImage)).toBe("none");
    }
    await cover.click({ trial: true });
    const bar = page.locator(".main-actionBar-ActionBarContainer");
    await expect(header.locator(":scope > div").first()).toHaveCSS("background-image", "none");
    await expect(page.locator("div:has(+ .main-actionBar-ActionBarContainer)")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    for (const [palette, rgb, text] of [
      ["iTerm2 Solarized Dark", "rgb(0, 43, 54)", "rgb(143, 159, 161)"],
      ["Pure White", "rgb(255, 255, 255)", "rgb(0, 0, 0)"],
    ]) {
      await chooseAppearance(page, palette);
      await expect(header.locator("h1")).toHaveCSS("color", text);
      await expect(header).toHaveCSS("background-color", rgb);
      await expect(bar).toHaveCSS("background-color", rgb);
      await expect(header.locator("h1")).toHaveCSS("text-shadow", "none");
      await page.getByTestId(pageId).screenshot({ path: info.outputPath(`${type}-${palette}.png`) });
    }
    await page.locator(".main-view-container").evaluate(el => el.insertAdjacentHTML("afterbegin",
      '<div class="before-scroll-node"><div><div data-testid="background-image"></div></div></div>'));
    await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.getByTestId("background-image")).toHaveCSS("background-size", "cover");
    await header.evaluate(el => el.prepend(document.querySelector('[data-testid="background-image"]')));
    await expect(header).toHaveCSS("background-color", "rgb(255, 0, 0)");
    await page.getByTestId("background-image").evaluate(el => el.remove());
    await expect(header).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });
}

test("artist without a banner keeps the header color through the controls and readable text", async ({ page }) => {
  await setScheme(page, "Grok Day");
  await page.evaluate(() => {
    document.body.classList.add("global-nav");
    document.querySelector(".Root__main-view").innerHTML = `
      <div class="main-view-container"><section data-testid="artist-page" style="color:var(--spice-text)">
        <div data-testid="entity-header" style="height:238px;position:relative">
          <div id="tint" style="--background-base:#a74838;--background-base-min-contrast:#54221a"></div>
          <div class="main-entityHeader-contentWrapper"><div class="main-entityHeader-headerText">
            <h1>Dijon</h1><button>Verified by Spotify</button><span class="encore-internal-color-text-base">4.4M monthly listeners</span>
          </div></div>
        </div>
        <div style="background:var(--spice-main)">
          <div style="background:red"></div>
          <div class="main-actionBar-ActionBarContainer" style="height:104px">
            <div class="os-viewport" data-overlayscrollbars-viewport><div class="main-actionBar-ActionBarRow">
              <button>Following</button>
            </div></div>
          </div>
          <section>Popular</section>
        </div>
      </section></div>`;
  });
  await page.addScriptTag({ path: join(theme, "theme.js") });
  const tint = page.locator("#tint");
  const row = page.locator(".main-actionBar-ActionBarContainer");
  const list = page.getByText("Popular");
  for (const height of [104, 132]) {
    await row.evaluate((el, h) => el.style.height = h + "px", height);
    await expect(tint).toHaveCSS("height", 238 + height + "px");
    const box = await tint.boundingBox();
    expect(box.y + box.height).toBeCloseTo((await list.boundingBox()).y);
  }
  for (const text of ["Dijon", "Verified by Spotify", "4.4M monthly listeners", "Following"]) {
    await expect(page.getByText(text)).toHaveCSS("color", "rgb(255, 255, 255)");
  }
  await expect(page.locator(".os-viewport")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await page.getByText("Following").click({ trial: true });
  await expect(list).toHaveCSS("color", "rgb(38, 38, 38)");
  await expect(list).toHaveCSS("text-shadow", "none");
});

test("full-bleed art follows a resized action row without moving the list", async ({ page }) => {
  await page.evaluate(() => {
    document.body.classList.add("global-nav");
    document.documentElement.style.setProperty("--spice-main", "#f5f5f5");
    document.querySelector(".Root__main-view").innerHTML = `
      <div class="main-view-container" style="position:relative">
        <div class="before-scroll-node"><div style="position:absolute;width:100%">
          <div data-testid="background-image" style="height:100%"></div>
        </div></div>
        <div data-testid="entity-header" style="height:200px"></div>
        <div><div class="main-actionBar-ActionBarContainer" style="height:80px">
          <div class="main-actionBar-ActionBarRow"><button>Follow</button></div>
        </div><section>Popular</section></div>
      </div>`;
  });
  await start(page);
  const art = page.getByTestId("background-image");
  await expect(art).toHaveCSS("background-size", "cover");
  await expect(art).toHaveCSS("background-position", "50% 50%");
  await expect(art).toHaveCSS("background-repeat", "no-repeat");
  await expect(page.getByText("Follow", { exact: true })).toHaveCSS("color", "rgb(255, 255, 255)");
  const row = page.locator(".main-actionBar-ActionBarContainer");
  for (const height of [80, 116]) {
    await row.evaluate((el, h) => el.style.height = h + "px", height);
    await expect(art).toHaveCSS("height", 200 + height + "px");
    const box = await art.boundingBox();
    expect(box.y + box.height).toBeCloseTo((await page.getByText("Popular").boundingBox()).y);
  }
  await art.evaluate((el) => el.remove());
  await expect(page.getByText("Follow", { exact: true })).not.toHaveCSS("color", "rgb(255, 255, 255)");
});

test("Now Playing stays flush with both edges before, during and after Canvas", async ({ page }) => {
  await page.setContent(`<style>
    [data-npv-root] { position:relative; overflow:hidden; height:100vh }
    [data-npv-root]::after { content:""; position:absolute; inset:0; pointer-events:none;
      border-radius:8px; box-shadow:0 0 0 8px black }
    [data-canvas-surface] { height:100%; border-radius:8px }
    video { width:100%; height:100%; display:block; transform:scale(1.1) }
  </style><body class="global-nav" style="margin:0">
    <aside class="Root__right-sidebar" style="margin-left:auto; width:36%">
      <div class="Root__right-sidebar-peek Root__right-sidebar-expanded" style="border-radius:8px; overflow:hidden">
        <aside id="Desktop_PanelContainer_Id" style="overflow:hidden">
          <div data-npv-root><section style="border-radius:12px">Lyrics</section></div>
        </aside>
      </div>
    </aside></body>`);
  await page.addStyleTag({ path: join(theme, "user.css") });
  const panel = page.locator("[data-npv-root]");
  async function checkCorners(target) {
    const result = await panel.evaluate((el, selector) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      const hit = (x, y) => document.elementFromPoint(x, y)?.matches(selector);
      return {
        corners: [top + 1, bottom - 1].flatMap((y) => [left - 1, left + 1, right - 1].map((x) => hit(x, y))),
        mask: getComputedStyle(el, "::after").boxShadow,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    }, target);
    expect(result).toEqual({ corners: [false, true, true, false, true, true], mask: "none", overflow: 0 });
  }
  for (const [name, width] of [["Grok Day", 900], ["Solarized-dark", 1280]]) {
    await page.setViewportSize({ width, height: 640 });
    await setScheme(page, name);
    await checkCorners("[data-npv-root], section");
    await panel.evaluate((el) => el.insertAdjacentHTML("afterbegin",
      "<div data-canvas-surface><video loop playsinline></video></div>"));
    await checkCorners("video");
    await expect(page.locator("section")).toHaveCSS("border-radius", "12px");
    await page.locator("[data-canvas-surface]").evaluate((el) => el.remove());
    await checkCorners("[data-npv-root], section");
  }
});

test("offscreen artwork pauses, then resumes without touching podcast video", async ({ page }) => {
  await start(page);
  await page.evaluate(async () => {
    const sidebar = document.createElement("aside");
    sidebar.className = "Root__right-sidebar";
    sidebar.innerHTML =
      "<div data-npv-root><video loop muted playsinline></video><video controls muted playsinline></video></div>";
    document.querySelector(".Root__top-container").append(sidebar);
    const canvas = document.createElement("canvas");
    const stream = canvas.captureStream();
    const playing = [...sidebar.querySelectorAll("video")].map((video) => {
      video.srcObject = stream;
      return video.play();
    });
    canvas.getContext("2d").fillRect(0, 0, 20, 20);
    await Promise.all(playing);
  });
  const artwork = page.locator("video[loop]");
  await artwork.evaluate((e) => (e.style.transform = "translateY(200vh)"));
  await expect(artwork).toHaveJSProperty("paused", true);
  await expect(page.locator("video[controls]")).toHaveJSProperty("paused", false);
  await artwork.evaluate((e) => (e.style.transform = "none"));
  await expect(artwork).toHaveJSProperty("paused", false);
});

test("wide library temporarily compacts the player without blocking clicks below it", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("glassify:player-mode", "auto"));
  await page.locator(bar).evaluate((e) =>
    e.insertAdjacentHTML(
      "afterbegin",
      `
    <div class="main-nowPlayingBar-left"><a data-testid="context-item-link">Kaiju</a>
    <span data-testid="now-playing-widget-v2-byline">sakanaction</span></div>`,
    ),
  );
  await start(page);
  const side = page.locator(".Root__nav-bar");
  await side.evaluate((el) => (el.style.width = "280px"));
  const caption = page.locator(".glass-track-caption");
  await expect(caption).toHaveText("sakanaction - Kaiju");
  await page.getByTestId("context-item-link").evaluate((e) => (e.textContent = "Music"));
  await expect(caption).toHaveText("sakanaction - Music");
  const box = await caption.boundingBox();
  expect(box.x + box.width / 2).toBeCloseTo(640, 0);
  expect(
    await caption.evaluate((e) => {
      const r = e.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e;
    }),
  ).toBe(false);
  await page.getByTestId("context-item-link").evaluate((e) => {
    e.textContent = "Symphony No. 9 in D Minor, Op. 125: IV. Finale – Live at the Royal Albert Hall, London";
  });
  expect(await caption.evaluate((e) => e.clientWidth === e.scrollWidth)).toBe(true);
  await page.setViewportSize({ width: 480, height: 640 });
  const narrow = await caption.boundingBox();
  expect(narrow.x).toBeGreaterThanOrEqual(32);
  expect(narrow.x + narrow.width).toBeLessThanOrEqual(448);
  await side.evaluate((el) => (el.style.width = "72px"));
  await expect(page.locator(bar)).toHaveAttribute("data-player-mode", "auto");
  await expect(caption).toHaveCount(0);
});

test("compact caption shows song changes before the old widget updates", async ({ page }) => {
  await startVolume(page);
  const caption = page.locator(".glass-track-caption");
  await expect(caption).toHaveText("Kaiju");
  const change = item => page.evaluate(item => {
    const player = Spicetify.Player;
    player.data = { item };
    player.dispatchEvent(Object.assign(new Event("songchange"), { data: player.data }));
  }, item);
  await change({ metadata: { artist_name: "Aster", title: "Rain" } });
  await expect(caption).toHaveText("Aster - Rain");
  await change({ name: "Sky", artists: [{ name: "A" }, { name: "B" }] });
  await page.getByTestId("context-item-link").evaluate(el => el.textContent = "Rain");
  await expect(caption).toHaveText("A, B - Sky");
  await change({ metadata: {} });
  await page.getByTestId("context-item-link").evaluate(el => el.textContent = "Live");
  await expect(caption).toHaveText("Live");
});

test("only clicking already selected artwork minimizes cinema", async ({ page }) => {
  await start(page);
  await page.locator(".Root__top-container").evaluate((root) => {
    root.insertAdjacentHTML(
      "beforeend",
      `<div><header style="--header-text-color:white">
      <div role="radiogroup"><button role="radio" value="artwork" aria-checked="false">Cover</button></div>
      <div><button aria-haspopup="menu">More</button><button>Fullscreen</button><button>Close</button></div>
      </header><div class="over-cinema-scroll"></div></div>`,
    );
    const header = root.querySelector("header");
    header.querySelector("[role=radio]").onclick = (e) => e.target.setAttribute("aria-checked", "true");
    header.querySelector(":scope > div:last-child > button:last-child").onclick = () => header.remove();
  });
  const cover = page.getByRole("radio");
  await cover.click();
  await expect(cover).toHaveAttribute("aria-checked", "true");
  await cover.click();
  await expect(cover).toHaveCount(0);
});

test("late right panel starts at its native maximum and stays resizable", async ({ page }) => {
  await start(page);
  await page.locator(".Root__top-container").evaluate((root) => {
    const side = document.createElement("aside");
    side.className = "Root__right-sidebar";
    side.addEventListener("input", (event) => (side.style.width = `${event.target.value}px`));
    root.append(side);
  });
  const side = page.locator(".Root__right-sidebar");
  await side.evaluate((el) => {
    el.innerHTML =
      '<div class="LayoutResizer__inline-start"><input type="range" min="280" max="420" value="300" step="10"></div>';
  });
  await expect(side).toHaveCSS("width", "420px");
  await side.locator("input").press("ArrowLeft");
  await expect(side).toHaveCSS("width", "410px");
});

test("search hides hints and wraps suggestions in reading order only on wide windows", async ({ page }) => {
  await page.locator(".Root__globalNav").evaluate((nav) => {
    nav.innerHTML = `<input class="main-topBar-searchBar" placeholder="Search">
      <span class="main-globalNav-searchInputTextWrapper">Search</span>
      <div id="search-dropdown"><div class="main-actionBar-ActionBarContainer">
        <ul role="grid"><li role="row">One</li><li role="row">Two</li><li role="row">Three</li></ul>
      </div></div>`;
  });
  await expect(page.locator(".main-globalNav-searchInputTextWrapper")).toBeHidden();
  for (const width of [959, 960, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    const [a, b, c] = await page
      .getByRole("row")
      .evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect()));
    expect(b.y === a.y && b.x > a.x).toBe(width >= 960);
    expect(c.x).toBe(a.x);
    expect(c.y).toBeGreaterThan(b.y);
  }
});

async function installMenu(page) {
  await page.evaluate(() => {
    window.Spicetify ??= {};
    window.Spicetify.React = {
      createElement: (component, props) => () => component(props),
      cloneElement: (element, props, children) => children
        ? { label: element.label, get items() { return children(); } }
        : Object.assign(element, props),
    };
    window.Spicetify.Menu = {
      Item: class {
        constructor(label, checked, choose) {
          Object.assign(this, { label, checked, choose });
        }
        _render() { return this; }
        setState(checked) { this.checked = checked; }
      },
      SubMenu: class {
        constructor(label, items) { this.label = label; this.items = items; }
        _render() { return this; }
        register() {
          if (this.label !== "Appearance") return;
          const menus = this._render().items;
          window.lyricsMenu = menus.find((menu) => menu.label === "Lyrics").items;
          window.themes = menus.find((menu) => menu.label === "Themes").items;
          window.choices = window.themes.flatMap((entry) => entry.items ?? entry);
          window.effects = menus.find((menu) => menu.label === "Effects").items;
          window.fontsMenu = menus.find((menu) => menu.label === "Fonts").items;
        }
      },
    };
  });
}

async function loadAppearance(page, base = "Glass-dark") {
  await setScheme(page, base);
  await installMenu(page);
  await page.addStyleTag({ path: join(theme, "user.css") });
  await page.addScriptTag({ path: join(theme, "theme.js") });
  await page.waitForFunction(() => Boolean(window.choices));
}

function chooseAppearance(page, name) {
  return page.evaluate((label) => window.choices.find((item) => item.label === label).choose(), name);
}

test("mini player recovers missing artwork and drops it when the song or native cover changes", async ({ page }, info) => {
  await page.evaluate(() => {
    Object.defineProperty(window, "documentPictureInPicture", { value: new EventTarget() });
  });
  await loadAppearance(page);
  await page.route("https://i.scdn.co/image/**", route => {
    if (route.request().url().endsWith("a".repeat(40))) return route.abort();
    return route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="teal"/><circle cx="32" cy="32" r="16" fill="orange"/></svg>',
    });
  });
  await page.evaluate(() => {
    const iframe = document.createElement("iframe");
    iframe.width = iframe.height = 313;
    iframe.style.border = "none";
    document.body.prepend(iframe);
    const win = iframe.contentWindow;
    win.document.body.style.margin = "0";
    win.document.body.innerHTML = `<main style="display:grid;--cinema-mode-top-offset:0">
      <div data-testid="pip-hover-element"><div class="SCaSogBVoxtfQ2MBmVk5">
        <div class="zP8RkaHAmFjjFP0aF9Uf" style="width:181px;height:181px">
          <svg data-testid="document-pip-cover-art-placeholder"></svg>
        </div>
      </div></div></main>`;
    window.track = (id, metadata) => {
      Spicetify.Player.data = { item: { uri: "spotify:track:" + id.repeat(22), metadata } };
      Spicetify.Player.dispatchEvent(new Event("songchange"));
    };
    track("a", { title: "Evening Train", image_url: "spotify:image:" + "a".repeat(40),
      image_small_url: "spotify:image:" + "b".repeat(40) });
    documentPictureInPicture.dispatchEvent(Object.assign(new Event("enter"), { window: win }));
  });
  const frame = page.frameLocator("iframe");
  const image = frame.locator("img");
  const note = frame.getByTestId("document-pip-cover-art-placeholder");
  await page.mouse.move(900, 500);
  await expect(frame.locator(".glass-mini-caption")).toHaveText("Evening Train");
  await expect(image).toBeVisible();
  expect(await image.evaluate(el => [el.naturalWidth, el.width, el.height])).toEqual([64, 313, 313]);
  await expect(note).toBeHidden();
  await page.locator("iframe").screenshot({ path: info.outputPath("recovered.png") });
  await page.evaluate(() => track("b", { title: "No artwork" }));
  await expect(image).toHaveCount(0);
  await expect(note).toBeVisible();
  await page.evaluate(() => track("c", { image_url: "https://i.scdn.co/image/" + "c".repeat(40) }));
  await expect(image).toBeVisible();
  await note.evaluate(el => el.parentElement.outerHTML = '<img data-testid="document-pip-cover-art" src="https://i.scdn.co/image/native">');
  await expect(frame.getByTestId("document-pip-cover-art")).toBeVisible();
  await expect(image).toHaveCount(1);
});

test("mini player lyrics show only the current line over square artwork with native floating controls", async ({ page }, info) => {
  await page.evaluate(() => {
    Object.defineProperty(window, "documentPictureInPicture", { value: new EventTarget() });
  });
  await loadAppearance(page);
  await page.evaluate(() => {
    const frame = document.createElement("iframe");
    frame.width = 380;
    frame.height = 380;
    frame.style.border = "none";
    document.body.prepend(frame);
    const win = frame.contentWindow;
    window.progress = 2000;
    window.play = (id, mediaType = "audio") => {
      Spicetify.Player.data = { item: {
        uri: "spotify:track:" + id.repeat(22), metadata: { artist_name: "Aster", title: "Evening Train" }, mediaType,
      } };
      Spicetify.Player.dispatchEvent(new Event("songchange"));
    };
    play("a");
    Spicetify.Player.getProgress = () => progress;
    window.miniVolume = .5;
    Spicetify.Player.getVolume = () => window.miniVolume;
    Spicetify.Player.setVolume = value => window.miniVolume = value;
    window.requests = [];
    Spicetify.CosmosAsync = { get: async url => {
      requests.push(url);
      const song = ["雨が上がった", "The last train leaves", "车窗映着傍晚的霞光和远处渐渐亮起的万家灯火", "The lights turn blue as the train rolls past the river", "海を渡る"];
      const result = { lyrics: { syncType: "LINE_SYNCED", lines: song.map((words, i) => ({ startTimeMs: String(i * 1000), words })) } };
      if (url.includes("/track/b")) await new Promise(resolve => { window.release = resolve; });
      if (url.includes("/track/c")) return { lyrics: { syncType: "UNSYNCED", lines: result.lyrics.lines } };
      return result;
    } };
    documentPictureInPicture.dispatchEvent(Object.assign(new Event("enter"), { window: win }));
    win.document.body.style.margin = "0";
    win.document.body.innerHTML = `<div class="encore-dark-theme" style="--extracted-background-color:red;position:relative;height:100vh">
      <div style="--mini-player-drag-display:flex;display:flex;justify-content:space-between"><button>Close</button><button>Settings</button></div>
      <main style='--cinema-mode-top-offset:-25px;display:grid;height:100vh;position:relative;grid-template:"media" 1fr "contextinfo" 64px / 1fr'>
        <div data-testid="pip-hover-element" style="grid-area:media;position:relative;margin:4px 4px 0;overflow:hidden">
          <div class="kE5TqNLSJBDg5PUxNsEu" style="height:calc(100vh - 70px);margin-top:-25px">
            <div class="SCaSogBVoxtfQ2MBmVk5" role="button" style="box-sizing:border-box;padding:30px 4px;width:100%;height:100%">
              <div data-testid="document-pip-cover-art" style="background:linear-gradient(135deg,#327388,#dd9981)"></div>
            </div>
          </div>
        </div>
        <div style="grid-area:contextinfo"><div data-testid="context-item-info-title">Evening Train</div><div><button aria-checked="false">Save</button></div></div>
        <div style="grid-area:media" data-testid="document-pip-hover-element">
          <div style="display:flex" data-testid="document-pip-player-controls">
            <div><button data-testid="control-button-skip-back">Prev</button></div>
            <div><button data-testid="control-button-playpause" style="min-width:48px;min-height:48px">
              <span style="width:48px;height:48px;background:white;color:white"><svg viewBox="0 0 16 16"><title>Play</title><path fill="white" d="M4 1L15 8L4 15Z"/></svg></span></button></div>
            <div><button data-testid="control-button-skip-forward">Next</button></div>
          </div>
          <div data-hold-to-double-speed-interactive><input style="width:100%;margin:0" type="range"></div>
        </div>
      </main></div>`;
    win.document.onclick = e => { window.lastButton = e.target.closest("button")?.textContent.trim(); };
  });
  const frame = page.frameLocator("iframe");
  const active = frame.locator(".glass-mini-lyrics");
  const panel = frame.locator("[data-glass-mini]");
  await expect(active).toHaveText("车窗映着傍晚的霞光和远处渐渐亮起的万家灯火");
  const lyricLines = () => active.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
  });
  expect(await lyricLines()).toBe(1);
  await expect(frame.locator(".glass-mini-caption")).toHaveText("Aster - Evening Train");
  await page.locator(bar).evaluate((el, html) => el.insertAdjacentHTML("beforeend", html), volumeGroup);
  const transport = frame.getByTestId("document-pip-player-controls");
  const caption = frame.locator(".glass-mini-caption");
  await page.getByTestId("volume-bar-toggle-mute-button").evaluate(button => {
    button.innerHTML = '<svg viewBox="0 0 16 16"><path d="M1 6H4L9 2V14L4 10H1Z M11 5Q15 8 11 11V9Q12 8 11 7Z"/></svg>';
    button.ariaLabel = "Mute";
    button.onclick = () => { button.ariaLabel = button.ariaLabel === "Mute" ? "Unmute" : "Mute"; };
  });
  const volume = frame.locator(".glass-mini-volume");
  const seekBar = frame.locator("[data-hold-to-double-speed-interactive] input");
  await page.mouse.move(900, 500);
  await expect(transport).toHaveCSS("opacity", "0");
  await expect(caption).toHaveCSS("opacity", "1");
  await expect(caption).not.toHaveCSS("text-shadow", "none");
  expect(await panel.evaluate(el => getComputedStyle(el, "::after").backgroundImage)).toContain("linear-gradient");
  await page.locator("iframe").screenshot({ path: info.outputPath("idle-title.png") });
  const seekLyric = time => page.evaluate(ms => {
    progress = ms;
    Spicetify.Player.dispatchEvent(new Event("onprogress"));
  }, time);
  await seekLyric(3100);
  await expect.poll(lyricLines).toBe(2);
  await page.locator("iframe").screenshot({ path: info.outputPath("wrapped-lyrics.png") });
  await seekLyric(2000);
  await expect.poll(lyricLines).toBe(1);
  await expect(volume).toHaveCSS("opacity", "0");
  await expect(active).toBeVisible();
  await expect(seekBar).toBeVisible();
  const cover = await frame.getByTestId("document-pip-cover-art").boundingBox();
  expect(cover.width).toBe(380);
  expect(cover.height).toBe(380);
  expect(cover).toEqual(await page.locator("iframe").boundingBox());
  await page.mouse.move(cover.x + 190, cover.y + 190);
  await expect(transport).toHaveCSS("opacity", "1");
  expect(await lyricLines()).toBe(1);
  const settings = await frame.getByRole("button", { name: "Settings" }).boundingBox();
  const textTop = await active.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().top;
  });
  expect(cover.y + textTop).toBeGreaterThan(settings.y + settings.height);
  await expect(transport).toHaveCSS("width", "128px");
  await expect(transport).toHaveCSS("height", "44px");
  for (const [i, name] of ["skip-back", "playpause", "skip-forward"].entries()) {
    const button = frame.getByTestId(`control-button-${name}`);
    const box = await button.boundingBox();
    expect(box).toEqual({ x: cover.x + 174 + (i - 1) * 38, y: cover.y + 306, width: 32, height: 32 });
    if (name === "playpause") expect(await button.locator("span").boundingBox()).toEqual(box);
  }
  await expect(caption).toHaveCSS("opacity", "1");
  await expect(volume).toHaveCSS("opacity", "1");
  await expect(volume.locator("svg")).toBeVisible();
  const speaker = await volume.boundingBox();
  const saved = await frame.getByRole("button", { name: "Save" }).boundingBox();
  expect(speaker.x + speaker.width / 2 + saved.x + saved.width / 2).toBeCloseTo(cover.x * 2 + cover.width, 1);
  expect(speaker.y + speaker.height / 2).toBe(cover.y + 322);
  await volume.click();
  await expect(volume).toHaveAccessibleName("Unmute");
  await volume.click();
  await expect(volume).toHaveAccessibleName("Mute");
  for (const [deltaY, value] of [[-100, .55], [100, .5], [3000, 0], [-3000, 1]]) {
    await volume.dispatchEvent("wheel", { deltaY });
    expect(await page.evaluate(() => window.miniVolume)).toBeCloseTo(value);
  }
  await page.mouse.move(cover.x + 190, cover.y + 360);
  await expect(caption).toBeVisible();
  for (const name of ["Settings", "Save", "Play", "Close"]) {
    const button = frame.getByRole("button", { name });
    const box = await button.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(cover.y);
    expect(box.y + box.height).toBeLessThanOrEqual(cover.y + cover.height);
    if (name === "Save") expect(box.y + box.height / 2).toBe(cover.y + 322);
    await button.click();
    expect(await page.evaluate(() => window.lastButton)).toBe(name);
  }
  const saveGroup = frame.getByRole("button", { name: "Save" }).locator("..");
  await saveGroup.evaluate((el, html) => {
    el.className = "aMYFDEFgs5t4R9snXvSZ";
    el.innerHTML = `<div class="QvJJnJWhSbtXZfCLd5Ot">${html}</div>`;
  }, recommendationButtons);
  const add = frame.getByLabel("Add recommendation");
  await expect(frame.getByLabel("Remove recommendation")).toBeHidden();
  await add.click();
  expect(await page.evaluate(() => window.lastButton)).toBe("+");
  await page.locator("iframe").screenshot({ path: info.outputPath("recommendation.png") });
  await frame.locator(".aMYFDEFgs5t4R9snXvSZ").evaluate(el => el.innerHTML = '<button aria-checked="true">Save</button>');
  await expect(frame.getByRole("button", { name: "Save" })).toBeVisible();
  const seek = await seekBar.boundingBox();
  expect(seek.y + seek.height / 2).toBeCloseTo(cover.y + cover.height - 1, 0);
  const fixed = [frame.getByTestId("document-pip-cover-art"), active, transport, volume, caption, seekBar,
    frame.getByTestId("control-button-playpause"), frame.getByRole("button", { name: "Save" })];
  const geometry = () => Promise.all(fixed.map(el => el.boundingBox()));
  const beforeQueue = await geometry();
  await page.locator("iframe").evaluate(f => f.height = 580);
  await panel.evaluate(el => {
    el.insertAdjacentHTML("afterbegin", `<div class="ifkTarfmtxXGT9L5dUWL" style="grid-area:extra">
      <div class="rQqJzjRRsVniwWgNFEtY" style="height:100%"><div>Queue</div>
        <div role="list" class="bV8it1_eiWt4hUBAOBVB" style="display:flex;flex-direction:column">
          ${Array.from({ length: 16 }, (_, i) => `<div role="button" class="lIonJp2gonnPZGgboRRg"><span class="ApXacwCrghgt7D_pON1F">Track ${i + 1}</span> — Aster</div>`).join("")}
        </div>
      </div></div>`);
  });
  const queue = frame.getByRole("list");
  expect((await queue.boundingBox()).y).toBeGreaterThanOrEqual(cover.y + cover.height);
  await queue.evaluate(el => el.scrollTop = 100);
  expect(await queue.evaluate(el => el.scrollTop)).toBe(100);
  expect(await geometry()).toEqual(beforeQueue);
  const topOffset = () => active.evaluate(p => p.getBoundingClientRect().top);
  await expect.poll(topOffset).toBe(0);
  const chooseFont = name => page.evaluate(label => {
    fontsMenu.find(group => group.label === "Lyrics · Simplified Chinese").items.find(item => item.label === label).choose();
  }, name);
  await chooseFont("Yuppy SC");
  await expect(active).toHaveCSS("font-family", /Yuppy SC/);
  await chooseFont("Reset to Default");
  await expect(active).not.toHaveCSS("font-family", /Yuppy SC/);
  const mismatch = await page.evaluate(async names => {
    const mini = document.querySelector("iframe").contentDocument;
    for (const name of names) {
      choices.find(item => item.label === name.replace("-dark", " Dark")).choose();
      await Promise.resolve();
      const source = getComputedStyle(document.documentElement);
      const style = getComputedStyle(mini.querySelector(".encore-dark-theme"));
      if (style.getPropertyValue("--extracted-background-color") !== source.getPropertyValue("--spice-main") ||
          style.getPropertyValue("--extracted-text-base") !== source.getPropertyValue("--spice-text")) return name;
    }
    return null;
  }, schemeNames);
  expect(mismatch).toBeNull();
  for (const name of ["OLED Black", "Pure White"]) {
    await chooseAppearance(page, name);
    const play = frame.getByTestId("control-button-playpause");
    await expect(play).toHaveCSS("background-color", name === "Pure White" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)");
    await expect(play.locator("path")).toHaveCSS("fill", name === "Pure White" ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)");
    await expect(frame.locator(".ifkTarfmtxXGT9L5dUWL")).toHaveCSS("background-color",
      name === "Pure White" ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)");
    await page.locator("iframe").screenshot({ path: info.outputPath(name + ".png") });
  }
  await frame.getByRole("button", { name: "Settings" }).evaluate(button => {
    // An iframe has no OS window. Apply only the deltas requested by the theme.
    window.resizeBy = (dx, dy) => {
      window.frameElement.width = innerWidth + dx;
      window.frameElement.height = innerHeight + dy;
    };
    button.onclick = () => document.querySelector(".ifkTarfmtxXGT9L5dUWL").remove();
  });
  await frame.getByRole("button", { name: "Settings" }).click();
  await expect(queue).toHaveCount(0);
  await expect(page.locator("iframe")).toHaveCSS("height", "380px");
  await expect.poll(geometry).toEqual(beforeQueue);
  await page.locator("iframe").screenshot({ path: info.outputPath("queue-closed.png") });
  await page.evaluate(() => {
    progress = 4100;
    Spicetify.Player.dispatchEvent(new Event("onprogress"));
  });
  await expect(active).toHaveText("海を渡る");
  await expect.poll(topOffset).toBe(0);
  await expect(active).toHaveAttribute("data-glass-lyric-script", "ja");
  await page.evaluate(() => {
    progress = 50;
    Spicetify.Player.dispatchEvent(new Event("onprogress"));
  });
  await expect(active).toHaveText("雨が上がった");
  await expect.poll(topOffset).toBe(0);
  await page.evaluate(() => { play("b"); play("c"); release(); });
  await expect(active).toBeEmpty();
  await page.evaluate(() => document.querySelector(".Root__main-view").insertAdjacentHTML("beforeend",
    '<section data-testid="lyrics-npv-section"><div class="xp5WpqjB3u9hFHWKn2aE"><div class="tUO1WBVA3vpkKoCsTCU_">Right panel line</div></div></section>'));
  // No progress events while paused, including on a late mount or seek.
  await expect(active).toHaveText("Right panel line");
  await page.locator('[data-testid="lyrics-npv-section"]').evaluate(root => {
    root.firstElementChild.className = "";
    root.insertAdjacentHTML("beforeend", '<div class="xp5WpqjB3u9hFHWKn2aE"><div class="tUO1WBVA3vpkKoCsTCU_">After seek</div></div>');
  });
  await expect(active).toHaveText("After seek");
  await page.evaluate(() => {
    Spicetify.Player.data = null;
    Spicetify.Player.dispatchEvent(new Event("songchange"));
  });
  await expect(caption).toHaveText("Evening Train");
  await expect(active).toBeEmpty();
  await page.locator('[data-testid="lyrics-npv-section"] .tUO1WBVA3vpkKoCsTCU_').last().evaluate(el => el.textContent = "Late line");
  await expect(active).toHaveText("Late line");
  await page.evaluate(() => {
    Spicetify.Player.data = { item: { uri: "spotify:track:" + "g".repeat(22) } };
    Spicetify.Player.dispatchEvent(new Event("onplaypause"));
  });
  await expect(active).toHaveText("雨が上がった");
  await expect(panel).toHaveCount(1);
  expect(await frame.getByTestId("document-pip-cover-art").boundingBox()).toEqual(cover);
  await frame.getByTestId("document-pip-hover-element").evaluate(el => el.replaceWith(el.cloneNode(true)));
  await expect(panel).toHaveCount(1);
  await frame.getByTestId("pip-hover-element").evaluate(el => {
    window.art = el.firstElementChild;
    el.innerHTML = '<div data-testid="video-player-document-pip"></div>';
  });
  await page.evaluate(() => play("d", "video"));
  await expect(panel).toHaveCount(0);
  await page.locator("iframe").evaluate(f => f.height = 130);
  await page.waitForFunction(() => document.querySelector("iframe").contentWindow.matchMedia("(max-height: 170px)").matches);
  await frame.getByTestId("pip-hover-element").evaluate(el => el.replaceChildren(window.art));
  await page.evaluate(() => play("e"));
  await expect.poll(() => page.evaluate(() => requests.length)).toBe(4);
  await page.locator("iframe").evaluate(f => f.height = 360);
  await expect(active).toHaveText("雨が上がった");
  await page.evaluate(() => {
    document.querySelector("iframe").contentWindow.dispatchEvent(new Event("pagehide"));
    play("f");
  });
  await expect(panel).toHaveCount(0);
  expect(await page.evaluate(() => requests.length)).toBe(5);
});

test("Effects keeps blur independent of themes, focus and Canvas sizing", async ({ page }) => {
  await loadAppearance(page);
  await page.evaluate(() => {
    document.body.classList.add("global-nav");
    document.querySelector(".Root__globalNav").innerHTML = '<input class="main-topBar-searchBar" aria-expanded="true">';
    document.querySelector(".Root__top-container").insertAdjacentHTML("beforeend",
      '<aside class="Root__right-sidebar"><div data-npv-root><div data-canvas-surface><video></video></div></div></aside>');
  });
  const choose = (label) => page.evaluate((label) => window.effects.find((item) => item.label === label).choose(), label);
  const filters = () => page.locator(".Root__top-container").evaluate((root) =>
    ["::before", "::after"].map((pseudo) => getComputedStyle(root, pseudo).backdropFilter));
  const blurred = [expect.stringContaining("blur("), expect.stringContaining("blur(")];
  const plain = ["none", "none"];
  const video = page.locator("video");
  const bounds = await video.boundingBox();
  expect(await filters()).toEqual(plain);
  await choose("Blur");
  expect(await filters()).toEqual(blurred);
  await page.evaluate(() => {
    Object.defineProperty(document, "hasFocus", { value: () => false });
    window.dispatchEvent(new Event("blur"));
  });
  expect(await filters()).toEqual(plain);
  await choose("Blur All");
  await chooseAppearance(page, "Grok Day");
  expect(await filters()).toEqual(blurred);
  expect(await video.boundingBox()).toEqual(bounds);
  await expect(video).toHaveCSS("border-radius", "0px");
  await page.reload();
  await loadAppearance(page);
  expect(await page.evaluate(() => window.effects.filter((item) => item.checked).map((item) => item.label))).toEqual(["Blur All"]);
  await choose("Standard");
  expect(await filters()).toEqual(plain);
  await expect(page.locator("html")).toHaveAttribute("data-glass-palette", "grok day");
});

test("regional font choices include GenRyu and Sarasa cuts in the appropriate menus", async ({ page }) => {
  await loadAppearance(page);
  const choices = await page.evaluate(() => Object.fromEntries(window.fontsMenu.filter(menu => menu.items).map((menu) =>
    [menu.label, menu.items.map((item) => item.label)])));
  for (const options of Object.values(choices)) {
    expect(options[0]).toBe("Reset to Default");
    expect(options).not.toContain(undefined);
  }
  for (const area of ["Interface", "Lyrics"]) {
    const tc = choices[`${area} · Traditional Chinese`];
    const sc = choices[`${area} · Simplified Chinese`];
    const ja = choices[`${area} · Japanese`];
    expect(tc).toEqual(expect.arrayContaining(["GenRyuMin2 TC", "GenRyuMin2 TW ExtraHeavy",
      "Sarasa UI TC", "Sarasa UI HC Italic", "Sarasa UI CL Bold Italic", "Lantinghei TC Heavy"]));
    expect(sc).toContain("Sarasa UI SC SemiBold");
    expect(sc).toContain("IBM Plex Sans SC");
    expect(tc).toContain("IBM Plex Sans TC");
    expect(ja).toContain("IBM Plex Sans JP");
    expect(ja).toEqual(expect.arrayContaining(["Sarasa UI J", "Sarasa UI J ExtraLight Italic", "Sarasa UI J Bold Italic"]));
    expect(ja).not.toContain("Sarasa UI TC");
    expect(tc).not.toContain("Sarasa UI J");
    expect(sc).not.toContain("Sarasa UI HC");
  }
});

test("all-section fonts switch from Plex to regional Sarasa and back to Spotify across reloads", async ({ page }, info) => {
  async function load() {
    await page.addStyleTag({ content: `html { --encore-body-font-stack: SpotifyMixUI, sans-serif }
      body { font-family: var(--encore-body-font-stack) }` });
    await loadAppearance(page);
    await page.locator(".Root__main-view").evaluate(el => {
      el.innerHTML = `<section data-testid="album-page" style="width:360px;font-size:20px;color:var(--spice-text);background:var(--spice-main)">
        <div data-testid="entity-header"><h1>Evening Train</h1></div>
        <span class="main-trackList-number">03</span> <span lang="en">Now Playing</span>
        <div lang="zh-CN">音乐 · 听见风声</div><div lang="zh-TW">音樂 · 聽見風聲</div><div lang="ja">雨はいつか</div>
        <div data-testid="lyrics-container"><p lang="en">The last train</p><p lang="zh-CN">听见</p>
          <p lang="zh-TW">聽見</p><p lang="ja">いつか</p></div></section>`;
    });
  }
  const choose = label => page.evaluate(name => fontsMenu.find(item => item.label === `${name} · All Sections`).choose(), label);
  const album = page.getByTestId("album-page");
  await load();
  await choose("IBM Plex Sans");
  await choose("Sarasa UI");
  await page.reload();
  await load();
  for (const selector of ["h1", ".main-trackList-number", "span[lang=en]", "p[lang=en]"]) {
    await expect(album.locator(selector)).toHaveCSS("font-family", /^"Glassify Sarasa UI",/);
  }
  for (const [lang, family] of [["zh-CN", "SC"], ["zh-TW", "TC"], ["ja", "J"]]) {
    for (const tag of ["div", "p"]) {
      await expect(album.locator(`${tag}[lang="${lang}"]`)).toHaveCSS("font-family", new RegExp(`"Sarasa UI ${family}"`));
    }
  }
  await album.screenshot({ path: info.outputPath("sarasa.png") });
  await choose("Spotify Default");
  await expect(album.locator("h1")).toHaveCSS("font-family", /^SpotifyMixUI/);
  await page.reload();
  await load();
  for (const field of await album.locator("h1, span, [lang]").all()) {
    await expect(field).toHaveCSS("font-family", /^SpotifyMixUI/);
  }
  await album.screenshot({ path: info.outputPath("spotify.png") });
  await page.evaluate(() => fontsMenu.find(group => group.label === "Lyrics · Japanese").items[0].choose());
  await expect(album.locator("p[lang=ja]")).toHaveCSS("font-family", /^"GenRyuMin2 JP"/);
  await expect(album.locator("div[lang=ja]")).toHaveCSS("font-family", /^SpotifyMixUI/);
});

test("Plex font preset tightens wrapped lines without shrinking text or instrumental gaps", async ({ page }, info) => {
  await loadAppearance(page);
  await page.evaluate(() => fontsMenu.find(item => item.label === "IBM Plex Sans · All Sections").choose());
  await page.reload();
  await loadAppearance(page);
  await page.locator(".Root__main-view").evaluate(el => {
    el.innerHTML = `<section style="font-size:20px;width:400px;color:var(--spice-text);background:var(--spice-main)">
      <div data-encore-id="text">Playlist · Ágnes<br>Yesterday</div>
      <div data-testid="lyrics-container">
        <div class="MFEBmMwUCW5Qmg8VwGim">Ágnes, gypsy skies<br>Sing it again</div>
        <div class="MFEBmMwUCW5Qmg8VwGim" lang="zh-CN">听见风声<br>这首歌</div>
        <div class="MFEBmMwUCW5Qmg8VwGim" lang="zh-TW">聽見風聲<br>這首歌</div>
        <div class="MFEBmMwUCW5Qmg8VwGim" lang="ja" style="margin-bottom:1.4em">雨はいつか<br>君の街へ</div>
        <div class="MFEBmMwUCW5Qmg8VwGim JraMqx9ZQax6C3ZIaMn2"></div>
      </div></section>`;
  });
  const ui = page.getByText("Playlist · Ágnes", { exact: false });
  await expect(ui).toHaveCSS("line-height", "23px");
  await expect(ui).toHaveCSS("font-family", /^"IBM Plex Sans",/);
  const lines = page.locator(".MFEBmMwUCW5Qmg8VwGim");
  for (const [i, family] of ["IBM Plex Sans", "IBM Plex Sans SC", "IBM Plex Sans TC", "IBM Plex Sans JP"].entries()) {
    const line = lines.nth(i);
    await expect(line).toHaveCSS("font-family", new RegExp(`"${family}"`));
    await expect(line).toHaveCSS("font-size", "20px");
    await expect(line).toHaveCSS("line-height", "23px");
    await expect(line).toHaveCSS("margin-bottom", i === 3 ? "28px" : "5px");
  }
  await page.locator(".Root__main-view section").screenshot({ path: info.outputPath("plex.png") });
  await page.evaluate(() => fontsMenu.find(group => group.label === "Lyrics · English").items[0].choose());
  await expect(lines.first()).not.toHaveCSS("font-family", /^"IBM Plex Sans",/);
  await expect(lines.first()).toHaveCSS("margin-bottom", "0px");
  await expect(lines.nth(3)).toHaveCSS("font-family", /^"IBM Plex Sans JP"/);
});

test("profile fonts switch independently, survive palette changes and reload, and reset per section", async ({ page }) => {
  const cases = [
    ["Interface · English", "Neue Montreal", "#english", "Neue Montreal"],
    ["Interface · Simplified Chinese", "Microsoft YaHei UI", "#sc", "Microsoft YaHei UI"],
    ["Interface · Traditional Chinese", "GenRyuMin2 TC", "#tc", "GenRyuMin2 TC"],
    ["Interface · Japanese", "GenRyuMin2 PJP", "#ui-jp", "GenRyuMin2 PJP"],
    ["Album & Playlist Titles", "Big Caslon", "h1", "Big Caslon"],
    ["Times & Track Numbers", "Geist Mono", ".main-trackList-number", "Geist Mono"],
    ["Lyrics · English", "Geist", "#latin", "Geist"],
    ["Lyrics · Simplified Chinese", "Yuppy SC", "#hans", "Yuppy SC"],
    ["Lyrics · Traditional Chinese", "Kaiti TC", "#hant", "Kaiti TC"],
    ["Lyrics · Japanese", "Hiragino Sans", "#jp", "Hiragino Sans"],
  ];
  async function load() {
    await loadAppearance(page);
    await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `
      <button id="english">Home</button><span id="sc" lang="zh-CN">音乐</span><span id="tc" lang="zh-TW">音樂</span>
      <button id="ui-jp" lang="ja-JP">ライブラリ</button>
      <section data-testid="album-page"><div data-testid="entity-header"><h1>Album</h1></div></section>
      <span class="main-trackList-number">05</span><section data-testid="lyrics-container">
      <p id="latin">Hello</p><p id="hans">这首歌</p><p id="hant">這首歌</p><p id="jp">この世界</p></section>`));
  }
  const choose = (group, font) => page.evaluate(([group, font]) => {
    const items = window.fontsMenu.find((menu) => menu.label === group).items;
    items.find((item) => item.label === font).choose();
    return items.filter((item) => item.checked).map((item) => item.label);
  }, [group, font]);
  await load();
  for (const [group, font] of cases) expect(await choose(group, font)).toEqual([font]);
  await chooseAppearance(page, "Grok Day");
  for (const [, , selector, family] of cases) {
    await expect(page.locator(selector)).toHaveCSS("font-family", new RegExp(family));
  }
  await page.reload();
  await load();
  await expect(page.locator("#latin")).toHaveCSS("font-family", /^Geist,/);
  await expect(page.locator(".main-trackList-number")).toHaveCSS("font-family", /^"Geist Mono", "GeistMono Nerd Font Mono"/);
  expect(await choose("Lyrics · English", "Reset to Default")).toEqual(["Reset to Default"]);
  await expect(page.locator("#latin")).toHaveCSS("font-family", /^system-ui,/);
  await expect(page.locator("#english")).toHaveCSS("font-family", /^"Neue Montreal"/);
  await expect(page.locator("#ui-jp")).toHaveCSS("font-family", /GenRyuMin2 PJP/);
  await expect(page.locator("#jp")).toHaveCSS("font-family", /^"Hiragino Sans"/);
  for (const [group, font, selector] of [
    ["Interface · English", "IBM Plex Sans", "#english"],
    ["Album & Playlist Titles", "IBM Plex Serif", "h1"],
    ["Times & Track Numbers", "IBM Plex Mono", ".main-trackList-number"],
    ["Lyrics · Simplified Chinese", "IBM Plex Sans SC", "#hans"],
  ]) {
    expect(await choose(group, font)).toEqual([font]);
    await expect(page.locator(selector)).toHaveCSS("font-family", new RegExp(`"${font}"`));
  }
});

test("Appearance works without the config endpoint or player, even when colors.css loads last", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.evaluate(() => localStorage.setItem("glassify:appearance", "grok day"));
  await page.addScriptTag({ path: join(theme, "theme.js") });
  await page.addStyleTag({ content: `:root{${schemeVars("Glass-dark")}}` });
  const surface = page.locator(".Root__main-view");
  await expect(surface).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await installMenu(page);
  await page.waitForFunction(() => Boolean(window.choices));
  for (const name of schemeNames) {
    await chooseAppearance(page, name.replace("-dark", " Dark"));
    const rgb = schemeTokens(name).main.match(/../g).map((pair) => parseInt(pair, 16));
    await expect(surface).toHaveCSS("background-color", `rgb(${rgb.join(", ")})`);
  }
  await chooseAppearance(page, "Grok Day");
  await expect(surface).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await chooseAppearance(page, "Follow System");
  await expect(surface).toHaveCSS("background-color", "rgb(0, 0, 0)");
});
test("appearance follows live system changes unless a saved palette is selected", async ({ page }) => {
  const choose = (name) => chooseAppearance(page, name);
  const background = (color) => expect(page.locator("body")).toHaveCSS("background-color", color);
  const light = "rgb(245, 245, 245)", dark = "rgb(0, 0, 0)";
  await page.emulateMedia({ colorScheme: "dark" });
  await loadAppearance(page);
  await background(dark);
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `
    <div id="lyrics-cinema" style="background:red"><div id="line" style="--lyrics-color-background:red;--lyrics-color-active:white">歌詞</div></div>
    <section data-testid="lyrics-container" style="--lyrics-color-background:red">歌词</section>
    <aside data-testid="lyrics-npv-section" style="--lyrics-color-background:red">歌词</aside>`));
  const line = page.locator("#line");
  await expect(line).toHaveCSS("--lyrics-color-active", "#ffffff");
  await page.emulateMedia({ colorScheme: "light" });
  await background(light);
  await expect(line).toHaveCSS("--lyrics-color-active", "#262626");
  await line.evaluate((e) => e.style.setProperty("--lyrics-color-background", "blue"));
  await expect(line).toHaveCSS("--lyrics-color-background", "#f5f5f5");
  for (const selector of ["#lyrics-cinema", '[data-testid="lyrics-container"]', '[data-testid="lyrics-npv-section"]']) {
    await expect(page.locator(selector)).toHaveCSS("background-color", light);
  }
  await choose("Glass Dark");
  await background(dark);
  await expect(line).toHaveCSS("--lyrics-color-background", "#000000");
  await expect(line).toHaveCSS("--lyrics-color-active", "#ffffff");
  await page.reload();
  await loadAppearance(page);
  await background(dark);
  await choose("Grok Day");
  await page.emulateMedia({ colorScheme: "dark" });
  await background(light);
  await choose("Follow System");
  await background(dark);
  expect(await page.evaluate(() => window.choices.filter((item) => item.checked).map((item) => item.label))).toEqual(["Follow System"]);
});

test("Appearance switches every palette and lyric surface without reloading, even with a CLI palette", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await loadAppearance(page, "Solarized-dark");
  const groups = await page.evaluate(() => window.themes.map(({ label, items }) =>
    [label, items?.map((item) => item.label).sort() ?? []]));
  expect(groups).toEqual([
    ["Follow System", []],
    ["Dynamic Dark", []],
    ["Dynamic Light", []],
    ["Light", [...lightSchemes].sort()],
    ["Dark", schemeNames.filter((name) => !lightSchemes.has(name)).map((name) => name.replace("-dark", " Dark")).sort()],
  ]);
  const selected = () => page.evaluate(() => window.choices.filter((item) => item.checked).map((item) => item.label));
  expect(await selected()).toEqual(["Solarized Dark"]);
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `
    <div id="lyrics-cinema" style="--lyrics-color-background:red;--lyrics-color-active:#666666">歌詞</div>
    <aside data-testid="lyrics-npv-section" style="--lyrics-color-background:blue">Lyrics</aside>`));
  const cinema = page.locator("#lyrics-cinema");
  const sidebar = page.locator('[data-testid="lyrics-npv-section"]');
  for (const name of schemeNames) {
    const label = name.replace("-dark", " Dark");
    await chooseAppearance(page, label);
    expect(await selected()).toEqual([label]);
    const tokens = schemeTokens(name);
    const expected = Object.entries(tokens).flatMap(([key, value]) => [
      ["--spice-" + key, "#" + value],
      ["--spice-rgb-" + key, value.match(/../g).map((pair) => parseInt(pair, 16)).join(",")],
    ]);
    const actual = await page.evaluate((keys) => {
      const style = getComputedStyle(document.documentElement);
      return keys.map((key) => [key, style.getPropertyValue(key).replaceAll(" ", "").toLowerCase()]);
    }, expected.map(([key]) => key));
    expect(actual, label).toEqual(expected);
    await expect(cinema).toHaveCSS("--lyrics-color-background", "#" + tokens.main);
    await expect(sidebar).toHaveCSS("--lyrics-color-background", "#" + tokens.main);
    await expect(page.locator("html")).toHaveCSS("color-scheme", lightSchemes.has(name) ? "light" : "dark");
  }
  await chooseAppearance(page, "Glass Dark");
  await expect(cinema).toHaveCSS("--lyrics-color-active", "#" + schemeTokens("Glass-dark").text);
  await chooseAppearance(page, "C64");
  await expect(cinema).toHaveCSS("--lyrics-color-active", "#" + schemeTokens("C64").text);
  await page.reload();
  await loadAppearance(page, "Solarized-dark");
  expect(await selected()).toEqual(["C64"]);
  await expect(page.locator("html")).toHaveCSS("--spice-main", "#40318d");
  await chooseAppearance(page, "Follow System");
  await expect(page.locator("html")).toHaveCSS("--spice-main", "#f5f5f5");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveCSS("--spice-main", "#000000");
});

test("previous light and dark choices still select the corresponding menu items", async ({ page }) => {
  for (const [mode, label] of [["light", "Grok Day"], ["dark", "Glass Dark"]]) {
    await page.evaluate((value) => localStorage.setItem("glassify:appearance", value), mode);
    await page.reload();
    await loadAppearance(page);
    expect(await page.evaluate(() => window.choices.find((item) => item.checked).label)).toBe(label);
  }
});

test("profile updates collapse when empty and stay compact when populated", async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend",
    '<div style="width:max-content"><div class="pfeZF9_5Z6Mm4RD5a7c7" style="padding:8px"><div class="LSzRS_yHeayWzjnw37T5">All caught up</div></div></div>'));
  const updates = page.locator(".pfeZF9_5Z6Mm4RD5a7c7");
  await expect(updates).toBeHidden();
  await updates.evaluate((el) => el.textContent = "New release");
  await expect(updates).toBeVisible();
  await expect(updates).toHaveCSS("width", "220px");
});

test("search results replace the hidden loading dropdown without losing input focus", async ({ page }) => {
  const nav = page.locator(".Root__globalNav");
  await nav.evaluate(el => {
    el.innerHTML = `<input class="main-topBar-searchBar" type="search" aria-expanded="true" aria-controls="search-dropdown">
      <div id="search-suggestions-loading-dropdown" role="listbox"><div class="main-actionBar-ActionBarContainer">
        <div aria-hidden="true">Loading</div></div></div>`;
  });
  const input = nav.getByRole("searchbox");
  await input.fill("b");
  const dropdown = nav.locator('[role="listbox"]');
  await expect(dropdown).toBeHidden();
  await dropdown.evaluate(el => {
    el.id = "search-dropdown";
    el.firstElementChild.innerHTML = '<button>Bon Iver</button>';
  });
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("b");
  await nav.getByRole("button", { name: "Bon Iver" }).click();
  await expect(nav.getByRole("button", { name: "Bon Iver" })).toBeFocused();
});

test("search results center on the window and do not cover playback", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await setScheme(page, "Glass-dark");
  await page.addScriptTag({ path: join(theme, "theme.js") });
  await page
    .locator(".Root__globalNav")
    .evaluate((nav) =>
      nav.insertAdjacentHTML(
        "beforeend",
        '<div class="main-globalNav-searchSection"><input class="main-topBar-searchBar" aria-expanded="true"><div id="search-dropdown"><div class="main-actionBar-ActionBarContainer" style="height:700px"></div></div></div>',
      ),
    );
  for (const width of [790, 1280]) {
    await page.setViewportSize({ width, height: 620 });
    const box = await page.locator("#search-dropdown > div").boundingBox();
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1);
    expect(Math.abs(box.y + box.height / 2 - 310)).toBeLessThan(1);
    expect(box.y + box.height).toBeLessThan((await page.locator(bar).boundingBox()).y);
  }
  await page.locator(".main-topBar-searchBar").evaluate((e) => e.setAttribute("aria-expanded", "false"));
  const dim = await page
    .locator(".Root__main-view")
    .evaluate((e) => getComputedStyle(e, "::after").backgroundColor);
  expect(dim).toBe("rgba(0, 0, 0, 0.15)");
  await expect(page.locator(".main-topBar-searchBar")).toHaveCSS("color", "rgb(240, 240, 240)");
});

test("fullscreen and sidebar lyric spacing persist independently and preserve timing gaps", async ({ page }) => {
  async function load() {
    await loadAppearance(page);
    await page.addStyleTag({ content: `
      .MFEBmMwUCW5Qmg8VwGim { font-size: 20px; margin-bottom: .6em }
      .MFEBmMwUCW5Qmg8VwGim:has(+ .JraMqx9ZQax6C3ZIaMn2) { margin-bottom: 1.4em }
    ` });
    await page.evaluate(() => {
      const verse = `<div class="MFEBmMwUCW5Qmg8VwGim">First</div>
        <div class="MFEBmMwUCW5Qmg8VwGim">Second</div><div class="JraMqx9ZQax6C3ZIaMn2"></div>`;
      document.body.insertAdjacentHTML("beforeend", `<div id="lyrics-cinema">${verse}</div>
        <aside data-testid="lyrics-npv-section">${verse}</aside><section data-testid="lyrics-container">${verse}</section>`);
    });
  }
  const choose = (label, index) => page.evaluate(([name, i]) => {
    window.lyricsMenu.find(menu => menu.label === name).items[i].choose();
  }, [label, index]);
  async function check(full, side) {
    const result = await page.evaluate(() => ["Fullscreen Lyrics", "Sidebar Lyrics"].map(name =>
      window.lyricsMenu.find(menu => menu.label === name).items.flatMap((item, i) => item.checked ? [i] : [])));
    expect(result).toEqual([[full], [side]]);
    for (const [selector, index] of [["#lyrics-cinema", full], ['[data-testid="lyrics-npv-section"]', side],
      ['[data-testid="lyrics-container"]', 0]]) {
      const lines = page.locator(`${selector} > .MFEBmMwUCW5Qmg8VwGim`);
      await expect(lines.first()).toHaveCSS("margin-bottom", ["12px", "6px", "5px"][index]);
      await expect(lines.last()).toHaveCSS("margin-bottom", "28px");
    }
  }
  await load();
  await check(0, 0);
  await choose("Fullscreen Lyrics", 1);
  await choose("Sidebar Lyrics", 2);
  await check(1, 2);
  await page.reload();
  await load();
  await check(1, 2);
  await choose("Fullscreen Lyrics", 2);
  await choose("Sidebar Lyrics", 1);
  await check(2, 1);
  await choose("Fullscreen Lyrics", 0);
  await check(0, 1);
  await choose("Sidebar Lyrics", 0);
  await check(0, 0);
});

const translationRow = (source, translation = "") => `<div class="MFEBmMwUCW5Qmg8VwGim">
  <div class="tUO1WBVA3vpkKoCsTCU_" lang="en">${source}</div>
  ${translation ? `<div class="ULuul4Syvtoi_fq4QdBs">${translation}</div>` : ""}
</div>`;
const chooseTranslation = page => page.evaluate(() => lyricsMenu.find(item => item.label === "Chinese Translation").choose());

async function translationPage(page, rows, { online = false, base, respond, failed, archive = {} } = {}) {
  // A private browser context with an intercepted HTTPS document, no Spotify traffic.
  const origin = "https://glassify.test";
  await page.route(`${origin}/`, route => route.fulfill({ contentType: "text/html", body: `<!doctype html>${shell}` }));
  await page.route(`${origin}/spicetify-config.json`, route => route.fulfill({ status: 404 }));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Browser.setPermission", {
    permission: { name: "loopback-network" }, setting: "granted", origin,
    browserContextId: (await cdp.send("Target.getTargetInfo")).targetInfo.browserContextId,
  });
  const calls = [];
  const token = "T".repeat(43);
  await page.route("http://127.0.0.1:43827/v1/*", async route => {
    const request = route.request();
    const name = request.url().split("/").pop();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: {
      "access-control-allow-origin": origin, "access-control-allow-headers": "authorization,content-type,x-glassify",
      "access-control-allow-methods": "POST,GET",
    } });
    if (failed) return route.abort();
    const send = (json, status = 200) => route.fulfill({ json, status, headers: { "access-control-allow-origin": origin } });
    const data = request.postDataJSON();
    calls.push({ name, data });
    if (name === "health") return send({ ok: true });
    if (request.headers().authorization !== `Bearer ${token}`) return send({ code: "PAIR" }, 401);
    if (name === "open-settings") return send({ ok: true });
    if (name === "settings") return send({
      revision: "test", preferNative: true, onlineEnabled: online, songLimits: { lines: 160, chars: 6000 },
      style: { sizeEm: 0.25, weight: 500, opacity: 0.7, align: "start", gapEm: -0.05, lineHeight: 1.35, letterSpacingEm: 0 },
    });
    const nativeIds = data.lines.filter(line => line.nativeAvailable).map(line => line.id);
    const eligible = data.lines.filter(line => !line.nativeAvailable);
    const translations = data.archiveOnly
      ? eligible.filter(line => archive[line.text]).map(line => ({ id: line.id, text: archive[line.text], archived: true }))
      : await respond(eligible);
    const missing = online && data.archiveOnly
      ? eligible.filter(line => !archive[line.text]).map(({ id, lang }) => ({ id, lang })) : [];
    return send({ nativeIds, translations, missing });
  });
  async function load() {
    await page.goto(`${origin}/`);
    await loadAppearance(page, base);
    await page.addStyleTag({ content: `
      #lyrics-cinema { width: 560px; padding: 32px; background: var(--spice-main); color: var(--spice-text) }
      .MFEBmMwUCW5Qmg8VwGim { font-size: 40px; line-height: 1.2; margin-bottom: .6em }
      .ULuul4Syvtoi_fq4QdBs { font-size: .6em; opacity: .7 }
    ` });
    await page.evaluate(html => {
      Spicetify.Player.data = { item: { uri: "spotify:track:a" } };
      Spicetify.PopupModal = {
        display: ({ content }) => {
          const modal = document.createElement("dialog");
          modal.append(content);
          document.body.append(modal);
          modal.showModal();
        },
        hide: () => document.querySelector("dialog").remove(),
      };
      Spicetify.showNotification = message => { window.notice = message; };
      document.body.insertAdjacentHTML("beforeend", `<section id="lyrics-cinema">${html}</section>
        <aside data-testid="lyrics-npv-section">${html}</aside><section data-testid="lyrics-container">${html}</section>`);
    }, rows);
  }
  await load();
  return { calls, load, async pair() {
    await chooseTranslation(page);
    await page.getByPlaceholder("Pairing token").fill(token);
    await page.getByRole("button", { name: "Pair", exact: true }).click();
    await page.waitForFunction(() => lyricsMenu.find(item => item.label === "Chinese Translation").checked);
  } };
}

for (const base of ["OLED Black", "Pure White"]) {
  test(`fullscreen lyrics pair once, resize native Chinese only and restore Spotify in ${base}`, async ({ page }, info) => {
    const rows = translationRow("The rain has stopped", "雨停了") + translationRow("Light on the water", "水面泛着光") +
      translationRow("No translation yet");
    const { calls, load, pair } = await translationPage(page, rows, { base });
    const translated = page.locator("#lyrics-cinema [data-glass-native-translation]");
    expect(calls).toEqual([]);
    await pair();
    await expect(translated).toHaveText(["雨停了", "水面泛着光"]);
    await page.evaluate(() => document.documentElement.style.setProperty("--glass-font-lyrics-hans", '"PingFang SC"'));
    await expect(translated.first()).toHaveCSS("font-family", /^"PingFang SC"/);
    await expect(translated.first()).toHaveCSS("font-size", "10px");
    await expect(translated.first()).toHaveCSS("font-weight", "500");
    await expect(translated.first()).toHaveCSS("margin-top", "-0.5px");
    await expect(translated.first()).toHaveCSS("line-height", "13.5px");
    await expect(translated.first()).toHaveCSS("opacity", "0.7");
    await expect(page.locator("[data-testid] .ULuul4Syvtoi_fq4QdBs").first()).toHaveCSS("font-size", "24px");
    expect(calls.filter(c => c.name === "translate" && c.data.archiveOnly).flatMap(c => c.data.lines.map(l => l.text)))
      .toEqual(["The rain has stopped", "Light on the water", "No translation yet"]);
    const cinema = page.locator("#lyrics-cinema");
    await expect(cinema).toHaveCSS("background-color", base === "OLED Black" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)");
    await cinema.screenshot({ path: info.outputPath("native.png") });
    await cinema.evaluate(root => {
      root.style.width = "200px";
      const line = root.firstElementChild;
      line.onclick = () => { window.seek = "first"; };
      line.querySelector(".ULuul4Syvtoi_fq4QdBs").textContent = "雨停了，远处的天空慢慢亮起来，街上的灯也一盏盏熄灭了。";
    });
    await expect.poll(() => translated.first().evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(13.5);
    const bounds = await translated.first().boundingBox();
    await page.mouse.click(bounds.x + 10, bounds.y + 10);
    expect(await page.evaluate(() => window.seek)).toBe("first");
    await load();
    await expect(translated).toHaveCount(2);
    await chooseTranslation(page);
    await expect(translated).toHaveCount(0);
    await expect(page.locator("#lyrics-cinema .ULuul4Syvtoi_fq4QdBs").first()).toHaveCSS("font-size", "24px");
    await page.evaluate(() => lyricsMenu.find(item => item.label === "Open Translation Settings…").choose());
    expect(calls.at(-1)).toEqual({ name: "open-settings", data: {} });
    expect(await page.evaluate(() => lyricsMenu.find(item => item.label === "Chinese Translation").checked)).toBe(false);
  });
}

test("fullscreen lyrics send one ordered song after late rows, native translations, archives and repeats", async ({ page }) => {
  const texts = Array.from({ length: 45 }, (_, i) => `Verse ${i}`);
  const rows = texts.slice(0, 30).map(text => translationRow(text)).join("") + translationRow("Verse 2") +
    translationRow("Native", "原译") + translationRow("Saved");
  const requests = [];
  const { pair } = await translationPage(page, rows, {
    online: true, archive: { Saved: "存档" }, respond: lines => {
      requests.push(lines.map(line => line.text));
      return lines.map(({ id, text }) => ({ id, text: `译${text}` })).reverse();
    },
  });
  await pair();
  const root = page.locator("#lyrics-cinema");
  await expect(root.locator("[data-glass-translation=archive]")).toHaveText("存档");
  await root.evaluate((el, html) => {
    el.insertAdjacentHTML("beforeend", html);
    window.scrollTo(0, 1000);
  }, texts.slice(30).map(text => translationRow(text)).join(""));
  await expect(root.locator("[data-glass-translation=online]")).toHaveText(
    [...texts.slice(0, 30), "Verse 2", ...texts.slice(30)].map(text => `译${text}`));
  expect(requests).toEqual([texts]);
});

test("fullscreen lyrics split only at the line or character limit without dropping boundary rows", async ({ page }) => {
  const texts = Array.from({ length: 160 }, (_, i) => `Line ${i}`);
  texts.push("A".repeat(3000), "B".repeat(3000), "Final");
  const requests = [];
  const { pair } = await translationPage(page, texts.map(text => translationRow(text)).join(""), {
    online: true, respond: lines => {
      requests.push(lines.map(line => line.text));
      return lines.map(({ id }) => ({ id, text: `段${requests.length}句${id}` }));
    },
  });
  await pair();
  const rendered = page.locator("#lyrics-cinema [data-glass-translation=online]");
  await expect(rendered).toHaveCount(163);
  await expect(rendered.nth(159)).toHaveText("段1句160");
  await expect(rendered.last()).toHaveText("段3句1");
  expect(requests).toEqual([texts.slice(0, 160), texts.slice(160, 162), ["Final"]]);
});

test("fullscreen lyrics deduplicate a chorus, replace late translations and ignore a stale track", async ({ page }) => {
  let release;
  const delayed = new Promise(resolve => { release = resolve; });
  const rows = translationRow("<span>Blue </span><span>sky</span>") + translationRow("Blue sky") +
    translationRow("Clouds above", "天上的云") + translationRow("♪");
  const { calls, pair } = await translationPage(page, rows, { online: true, respond: async lines => {
    if (lines[0].text === "Old song") await delayed;
    return lines.map(({ id, text }) => ({ id, text: text === "Blue sky" ? "蓝天" : text === "New song" ? "新歌" : "旧歌" }));
  } });
  await pair();
  const cinema = page.locator("#lyrics-cinema");
  const generated = cinema.locator("[data-glass-translation]");
  await expect(generated).toHaveText(["蓝天", "蓝天"]);
  expect(calls.filter(c => c.name === "translate" && !c.data.archiveOnly).flatMap(c => c.data.lines.filter(l => !l.nativeAvailable).map(l => l.text)))
    .toEqual(["Blue sky"]);
  await expect(page.locator("[data-testid] [data-glass-translation]")).toHaveCount(0);
  await cinema.locator(".MFEBmMwUCW5Qmg8VwGim").first().evaluate(row => {
    row.insertAdjacentHTML("beforeend", '<div class="ULuul4Syvtoi_fq4QdBs">晴空</div>');
  });
  await expect(cinema.locator("[data-glass-native-translation]")).toHaveText(["晴空", "天上的云"]);
  await expect(generated).toHaveText(["蓝天"]);
  await cinema.evaluate((root, html) => { root.innerHTML = html; }, translationRow("Old song"));
  await expect.poll(() => calls.findLast(c => c.name === "translate" && !c.data.archiveOnly)?.data.lines[0].text).toBe("Old song");
  await cinema.evaluate(root => {
    Spicetify.Player.data.item.uri = "spotify:track:b";
    Spicetify.Player.dispatchEvent(new Event("songchange"));
    root.querySelector(".tUO1WBVA3vpkKoCsTCU_").textContent = "New song";
  });
  release();
  await expect(generated).toHaveText(["新歌"]);
  await cinema.evaluate((root, line) => {
    root.outerHTML = `<section><div class="over-cinema-scroll"></div>
      <div style="--cinema-mode-bg-color-from:black"><div id="other" style="--lyrics-color-background:black;--lyrics-color-active:white">
        ${line}</div></div></section>`;
  }, translationRow("New song"));
  await expect(page.locator("#other [data-glass-translation]")).toHaveText(["新歌"]);
  await chooseTranslation(page);
  await expect(page.locator("[data-glass-translation]")).toHaveCount(0);
});

test("fullscreen lyrics self-test reports pairing and real row counts without enabling online translation", async ({ page }, info) => {
  const { pair, calls } = await translationPage(page, translationRow("Blue sky", "蓝天"));
  const check = () => page.evaluate(() => lyricsMenu.find(item => item.label === "Test Translation…").choose());
  await check();
  const modal = page.getByRole("status");
  await expect(modal).toContainText("尚未配对");
  await expect(modal).toContainText("已关闭");
  await page.evaluate(() => Spicetify.PopupModal.hide());
  await pair();
  await expect(page.locator("[data-glass-native-translation]")).toHaveCount(1);
  expect(await page.evaluate(() => window.notice)).toContain("Spotify 原译 → 本机存档");
  await check();
  await expect(modal).toContainText("连接和配对正常");
  await expect(modal).toContainText("已采用原译 1 行");
  await expect(modal).toContainText("联网补译：关闭");
  await modal.screenshot({ path: info.outputPath("status.png") });
  expect(calls.at(-1).data.archiveOnly).toBe(true);
  expect(calls.at(-1).data.lines.map(line => [line.lang, line.nativeAvailable]))
    .toEqual([["ko", true], ["ja", true], ["en", true], ["fr", true]]);
});

test("fullscreen lyrics wait for the visible panel and reconnect after it is hidden", async ({ page }) => {
  const { pair, calls } = await translationPage(page, "", { archive: { Rain: "雨" } });
  await page.evaluate(line => {
    document.querySelector("#lyrics-cinema").hidden = true;
    document.body.insertAdjacentHTML("beforeend", `<section id="panel">
      <div style="--lyrics-color-background:black;--lyrics-color-active:white">${line}</div></section>`);
  }, translationRow("Rain"));
  await pair();
  const panel = page.locator("#panel");
  const archived = panel.locator("[data-glass-translation]");
  await panel.evaluate(root => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => {
    root.style.setProperty("--cinema-mode-bg-color-from", "black");
    resolve();
  }))));
  for (let i = 0; i < 2; i++) {
    await panel.evaluate(root => { root.hidden = false; });
    await expect(archived).toHaveText(["雨"]);
    await panel.evaluate(root => { root.hidden = true; });
    await expect(archived).toHaveCount(0);
  }
  expect(calls.filter(c => c.name === "translate")).toHaveLength(2);
});

test("fullscreen lyrics restore archived lines offline and prefer later Spotify Chinese", async ({ page }) => {
  const { pair, calls } = await translationPage(page, translationRow("Rain") + translationRow("Sky", "天空"), {
    archive: { Rain: "雨", Sky: "旧译" },
  });
  await pair();
  const archived = page.locator('#lyrics-cinema [data-glass-translation="archive"]');
  await expect(archived).toHaveText(["雨"]);
  await expect(archived).toHaveCSS("font-size", "10px");
  await expect(archived).toHaveCSS("font-weight", "500");
  await expect(archived).toHaveCSS("margin-top", "-0.5px");
  await expect(page.locator("#lyrics-cinema [data-glass-native-translation]")).toHaveText(["天空"]);
  await archived.evaluate(node => node.parentElement.insertAdjacentHTML("beforeend", '<div class="ULuul4Syvtoi_fq4QdBs">下雨了</div>'));
  await expect(archived).toHaveCount(0);
  await expect(page.locator("#lyrics-cinema [data-glass-native-translation]")).toHaveText(["下雨了", "天空"]);
  expect(calls.some(c => c.name === "translate" && !c.data.archiveOnly)).toBe(false);
});

test("fullscreen lyrics refresh reused lines in song order and restore removed native translations", async ({ page }) => {
  const { pair, calls } = await translationPage(page, translationRow("Rain") + translationRow("Sky") + translationRow("Rain"), {
    archive: { Rain: "雨", Sky: "天", Moon: "月", Star: "星" },
  });
  await pair();
  const root = page.locator("#lyrics-cinema");
  const translated = root.locator("[data-glass-translation]");
  await expect(translated).toHaveText(["雨", "天", "雨"]);
  await root.evaluate(el => {
    const lines = el.querySelectorAll(".tUO1WBVA3vpkKoCsTCU_");
    lines[2].firstChild.data = "Star";
    lines[0].textContent = "Moon";
  });
  await expect(translated).toHaveText(["月", "天", "星"]);
  expect(calls.at(-1).data.lines.map(line => line.text)).toEqual(["Moon", "Star"]);
  await root.evaluate(el => el.children[1].insertAdjacentHTML("beforeend", '<div class="ULuul4Syvtoi_fq4QdBs">天空</div>'));
  await expect(root.locator("[data-glass-native-translation]")).toHaveText("天空");
  await root.locator("[data-glass-native-translation]").evaluate(el => el.remove());
  await expect(translated).toHaveText(["月", "天", "星"]);
});

test("fullscreen lyrics leave translation unchecked when the companion cannot connect", async ({ page }) => {
  await translationPage(page, translationRow("Still here", "还在"), { failed: true });
  await chooseTranslation(page);
  expect(await page.evaluate(() => window.notice)).toContain("npm start");
  await page.evaluate(() => lyricsMenu.find(item => item.label === "Test Translation…").choose());
  await expect(page.getByRole("status")).toContainText("无法完成自检");
  expect(await page.evaluate(() => lyricsMenu.find(item => item.label === "Chinese Translation").checked)).toBe(false);
  await expect(page.locator("#lyrics-cinema .ULuul4Syvtoi_fq4QdBs")).toHaveCSS("font-size", "24px");
});

test("fullscreen lyrics distinguish past, current and upcoming lines without changing the sidebar", async ({ page }) => {
  await loadAppearance(page);
  await page.evaluate(() => window.fontsMenu.find(menu => menu.label === "Lyrics · English")
    .items.find(item => item.label === "Neue Montreal").choose());
  await page.addStyleTag({ content: `
    [style*="--cinema-mode-bg-color-from"] { font-weight: 700 }
    .MFEBmMwUCW5Qmg8VwGim.NToFVceZLenbhmfcDb3s { opacity: .5 }
  ` });
  await page.evaluate(() => {
    const past = "NToFVceZLenbhmfcDb3s", next = "tixQoLB1xUrPglVJ91J4", gap = " JraMqx9ZQax6C3ZIaMn2";
    const lines = [past, past, past + gap, "xp5WpqjB3u9hFHWKn2aE", next + gap, next, next]
      .map(state => `<div class="MFEBmMwUCW5Qmg8VwGim ${state}"><div>${state.endsWith(gap) ? "" :
        '<span lang="en">World</span><span lang="zh-Hans">这个世界</span><span lang="zh-Hant">這個世界</span><span lang="ja">この世界</span>'}</div></div>`).join("");
    document.body.insertAdjacentHTML("beforeend", `
      <section><div class="over-cinema-scroll"></div>
        <div style="--cinema-mode-bg-color-from:black"><div id="lines" style="--lyrics-color-background:black;--lyrics-color-active:white">${lines}</div></div>
      </section><aside data-testid="lyrics-npv-section">${lines}</aside>`);
  });
  const state = (selector) => page.locator(selector).evaluateAll(lines => lines.map(line => {
    const words = [...line.querySelectorAll("span")].map(word => getComputedStyle(word));
    return [[...new Set(words.map(style => style.fontWeight))].join(","), getComputedStyle(line).opacity,
      words.some(style => style.textShadow !== "none")];
  }));
  const words = "> div:not(.JraMqx9ZQax6C3ZIaMn2)";
  const cinema = `#lines ${words}`;
  const english = page.locator("#lines span:lang(en)");
  await expect(english.last()).toHaveCSS("font-family", /^"Neue Montreal"/);
  await expect(english.nth(2)).toHaveCSS("font-family", /^"Neue Montreal"/);
  await expect(page.locator("#lines span:lang(ja)").last()).toHaveCSS("font-family", /^"GenRyuMin2 JP"/);
  expect(await state(cinema)).toEqual([
    ["700", "0.5", false], ["700", "0.5", false], ["700", "1", false],
    ["700", "0.96", false], ["700", "0.96", false],
  ]);
  expect(await state(`[data-testid="lyrics-npv-section"] ${words}`)).toEqual([
    ["400", "0.5", false], ["400", "0.5", false], ["700", "1", false],
    ["400", "1", false], ["400", "1", false],
  ]);
  await page.locator(cinema).evaluateAll(([, past, current, next]) => {
    next.className = current.className;
    current.className = past.className;
  });
  expect(await state(cinema)).toEqual([
    ["700", "0.5", false],
    ["700", "0.5", false], ["700", "0.5", false], ["700", "1", false], ["700", "0.96", false],
  ]);
});

test("fullscreen lyrics stay full size across timing gaps without rewrapping", async ({ page }) => {
  await page.evaluate(() => {
    const past = "NToFVceZLenbhmfcDb3s", next = "tixQoLB1xUrPglVJ91J4", gap = "JraMqx9ZQax6C3ZIaMn2";
    const lines = [past, past, `${past} ${gap}`, past, "xp5WpqjB3u9hFHWKn2aE", next, `${next} ${gap}`, next, next]
      .map(state => `<div class="MFEBmMwUCW5Qmg8VwGim ${state}">${state.includes(gap) ? "" : "A long line wrapping onto several lines"}</div>`).join("");
    document.body.insertAdjacentHTML("beforeend", `<div id="lyrics-cinema" style="width:160px;font-size:20px">${lines}</div>
      <aside data-testid="lyrics-npv-section">${lines}</aside>`);
  });
  const rows = page.locator("#lyrics-cinema > div:not(.JraMqx9ZQax6C3ZIaMn2)");
  const geometry = () => rows.evaluateAll(lines => lines.map(el => {
    const rect = el.getBoundingClientRect();
    const offset = rect.left - el.parentElement.getBoundingClientRect().left;
    return [Math.round(100 * rect.width / el.offsetWidth), Number(offset.toFixed(1))];
  }));
  const fullSize = Array(7).fill([100, 0]);
  expect(await geometry()).toEqual(fullSize);
  await expect(page.getByTestId("lyrics-npv-section").locator("div").first()).toHaveCSS("scale", "none");
  const height = await rows.nth(4).evaluate(el => el.offsetHeight);
  await rows.evaluateAll(lines => {
    lines[3].className = lines[2].className;
    lines[4].className = "MFEBmMwUCW5Qmg8VwGim xp5WpqjB3u9hFHWKn2aE";
  });
  expect(await geometry()).toEqual(fullSize);
  expect(await rows.nth(4).evaluate(el => el.offsetHeight)).toBe(height);
});

test("fullscreen lyrics retain playback opacity while browsing", async ({ page }) => {
  await loadAppearance(page);
  await page.evaluate(() => {
    window.fontsMenu.find(menu => menu.label === "Lyrics · English").items.find(item => item.label === "Neue Montreal").choose();
    const lines = ["NToFVceZLenbhmfcDb3s", "NToFVceZLenbhmfcDb3s", "xp5WpqjB3u9hFHWKn2aE",
      "tixQoLB1xUrPglVJ91J4", "tixQoLB1xUrPglVJ91J4"].map(state =>
      `<div class="MFEBmMwUCW5Qmg8VwGim ${state}" style="height:60px"><span>Lyrics</span></div>`).join("");
    document.body.insertAdjacentHTML("beforeend", `
      <section style="position:fixed;inset:0;z-index:9999">
        <div id="port" style="overflow:auto;height:180px">
          <div style="--cinema-mode-bg-color-from:black"><div id="verse" style="--lyrics-color-background:black;--lyrics-color-active:white">${lines}</div></div>
        </div>
        <div class="over-cinema-scroll"><div class="oynDTc2WWuxgQr7bKZ9x"><button>Sync</button></div></div>
      </section>`);
  });
  const port = page.locator("#port");
  const lines = page.locator("#verse > div");
  const styles = () => lines.evaluateAll(rows => rows.map(row =>
    [getComputedStyle(row.firstChild).fontWeight, getComputedStyle(row).opacity]));
  await page.addStyleTag({ content: ".MFEBmMwUCW5Qmg8VwGim.NToFVceZLenbhmfcDb3s { opacity: .5 }" });
  const synced = [["700", "0.5"], ["700", "0.5"], ["700", "1"], ["700", "0.96"], ["700", "0.96"]];
  expect(await styles()).toEqual(synced);
  await page.mouse.move(50, 90);
  await page.mouse.wheel(0, 55);
  await expect.poll(() => port.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  expect(await styles()).toEqual(synced);
  await expect(lines.last().locator("span")).toHaveCSS("font-family", /^"Neue Montreal"/);
});

test("current lyrics stay shadow-free across views and song changes", async ({ page }) => {
  await loadAppearance(page);
  await page.addStyleTag({ content: `
    .surface p { color: var(--lyrics-color-inactive) }
    .surface p.xp5WpqjB3u9hFHWKn2aE { color: var(--lyrics-color-active) }
  ` });
  await chooseAppearance(page, "GitHub Light Default");
  await page.evaluate(() => {
    for (const attr of ['data-testid="lyrics-container"', 'data-testid="lyrics-npv-section"', 'id="lyrics-cinema"']) {
      document.body.insertAdjacentHTML("beforeend", `<section ${attr} class="surface"
          style="--lyrics-color-background:red;--lyrics-color-active:white;--lyrics-color-inactive:#353535">
        <p class="MFEBmMwUCW5Qmg8VwGim xp5WpqjB3u9hFHWKn2aE"><span class="D1vLEbYvPMSQij_CFIgh">Now</span></p>
        <p class="MFEBmMwUCW5Qmg8VwGim">Next</p>
      </section>`);
    }
  });
  const surfaces = await page.locator(".surface").all();
  for (const surface of surfaces) {
    await expect(surface).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(surface.locator("span")).toHaveCSS("color", "rgb(31, 35, 40)");
    await expect(surface.locator("span")).toHaveCSS("text-shadow", "none");
    await expect(surface.locator("p").last()).toHaveCSS("text-shadow", "none");
  }
  const line = surfaces[0].locator("p").first();
  await surfaces[0].evaluate((e) => e.style.setProperty("--lyrics-color-background", "cyan"));
  await expect(line).toHaveCSS("color", "rgb(31, 35, 40)");
  await chooseAppearance(page, "Glass Dark");
  await expect(line).toHaveCSS("text-shadow", "none");
  await expect(line).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(surfaces[0]).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await surfaces[0].evaluate((e) => e.style.removeProperty("--lyrics-color-background"));
  await expect(line).toHaveCSS("color", "rgb(255, 255, 255)");
  await surfaces[0].evaluate((e) => {
    for (const p of e.querySelectorAll("p")) p.classList.toggle("xp5WpqjB3u9hFHWKn2aE");
  });
  await expect(line.locator("span")).toHaveCSS("text-shadow", "none");
  await expect(surfaces[0].locator("p").last()).toHaveCSS("text-shadow", "none");
});

test("lyrics use theme backgrounds and a grayscale text ladder, never album colors", async ({ page }) => {
  await setScheme(page, "Solarized-dark");
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div id="lyrics-cinema">
        <section id="cinema" style="--lyrics-color-background:black;--lyrics-color-active:#ffaa33;--lyrics-color-inactive:#ffcc66;--lyrics-color-passed:#ffdd88">
          <p>Solarized</p>
        </section>
      </div>
      <section id="preview" data-testid="lyrics-npv-section" style="--lyrics-color-background:black;--lyrics-color-active:#ffaa33;--lyrics-color-inactive:#ffcc66"></section>
      <div id="cinema-lyrics" style="--lyrics-color-background:black;--lyrics-color-active:#ffaa33;--lyrics-color-messaging:#ffaa33"></div>
      <div id="cinema-art" style="--background-base:black;--cinema-mode-bg-color-from:black;--cinema-mode-bg-color-to:black;--cinema-mode-bg-image:url(foo.png)"></div>`,
    );
  });
  await page.addScriptTag({ path: join(theme, "theme.js") });
  await expect(page.locator("html")).toHaveAttribute("data-glass-palette", "solarized-dark");
  const lyricVars = await page.locator("#cinema").evaluate((e) => {
    const style = getComputedStyle(e);
    return [
      style.getPropertyValue("--lyrics-color-background").trim(),
      style.getPropertyValue("--lyrics-color-active").trim(),
      style.getPropertyValue("--lyrics-color-inactive").trim(),
      style.getPropertyValue("--lyrics-color-passed").trim(),
    ];
  });
  const text = schemeTokens("Solarized-dark").text;
  expect(lyricVars[0]).toBe("#002b36");
  expect(lyricVars[1]).toBe("#" + text);
  expect(lyricVars[2]).toMatch(/72%/);
  expect(lyricVars[3]).toMatch(/45%/);
  await expect(page.locator("#lyrics-cinema")).toHaveCSS("background-color", "rgb(0, 43, 54)");
  for (const id of ["#preview", "#cinema-lyrics"]) {
    expect(
      await page.locator(id).evaluate((e) => getComputedStyle(e).getPropertyValue("--lyrics-color-background").trim()),
    ).toBe("#002b36");
    await expect(page.locator(id)).toHaveCSS("--lyrics-color-active", "#" + text);
  }
  const cinemaArt = await page.locator("#cinema-art").evaluate((e) => {
    const style = getComputedStyle(e);
    return [
      style.getPropertyValue("--background-base").trim(),
      style.getPropertyValue("--cinema-mode-bg-color-from").trim(),
      style.getPropertyValue("--cinema-mode-bg-color-to").trim(),
      style.getPropertyValue("--cinema-mode-bg-image").trim(),
    ];
  });
  expect(cinemaArt).toEqual(["#002b36", "#002b36", "#002b36", "linear-gradient(transparent, transparent)"]);

  // Album inline colors are ignored even when they would have been readable.
  await page.locator("#cinema").evaluate((e) => e.style.setProperty("--lyrics-color-active", "#ffaa33"));
  await expect(page.locator("#cinema")).toHaveCSS("--lyrics-color-active", "#" + text);
  await page.addStyleTag({ content: ":root{--spice-text:#262626}" });
  await expect(page.locator("#cinema")).toHaveCSS("--lyrics-color-active", "#262626");
});

test("profile menu account tray is narrowed to fit its content", async ({ page }) => {
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div id="context-menu"><div class="main-contextMenu-menu" role="menu">
        <div id="account-tray" style="--account-switcher-tray-width:320px;width:var(--account-switcher-tray-width);height:8px"></div>
        <div class="sJz1Qb7lttFnYNhonzSm" style="width:var(--account-switcher-tray-width)">Profile</div>
        <button style="width:var(--account-switcher-tray-width, 100px)">Settings</button>
      </div></div>`,
    );
  });
  await expect(page.locator("#account-tray")).toHaveCSS("width", "220px");
  await expect(page.getByText("Profile", { exact: true })).toHaveCSS("width", "220px");
  await expect(page.getByRole("button", { name: "Settings" })).toHaveCSS("width", "100px");
});

test("bundled Ghostty schemes keep their palette colors", () => {
  const keys = [
    "main", "sidebar", "player", "card", "shadow", "main-elevated", "highlight",
    "highlight-elevated", "notification", "notification-error", "text", "subtext",
    "text-light", "sidebar-text", "accent", "accent_inactive", "button", "button-text",
    "button-active", "button-disabled", "header-play", "selected-row", "tab-active",
    "misc", "border", "subdued",
  ];
  const expected = {
    Urple: { main: "1b1b23", accent: "a063eb", "header-play": "867aed", "button-active": "37a415" },
    "Grok Day": { main: "f5f5f5", text: "262626", accent: "2f64d2", "header-play": "7d4bc6" },
    Hardcore: { main: "121212", accent: "66d9ef", "header-play": "f92672", "button-active": "a6e22e" },
    "GitHub": { main: "f4f4f4", text: "3e3e3e", accent: "003e8a", "header-play": "970b16" },
    "Nord Light": { main: "e5e9f0", text: "414858", accent: "4c566a", "header-play": "416c80" },
    "Cyberpunk": { main: "332a57", text: "e5e5e5", accent: "00bfff", "header-play": "21f6bc" },
    "Adventure Time": { main: "1f1d45", text: "f8dcc0", accent: "c8faf4", "header-play": "efbf38" },
    "Alien Blood": { main: "0f1610", text: "73fa91", accent: "18e000", "header-play": "00e0c4" },
    "Black Metal": { main: "000000", text: "c1c1c1", accent: "aaaaaa", "header-play": "dd9999" },
    "C64": { main: "40318d", text: "f7f7f7", accent: "bfce72", "header-play": "67b6bd" },
    "Django": { main: "0b2f20", text: "f8f8f8", accent: "73da70", "header-play": "ff943b" },
  };
  for (const name of schemeNames) {
    const tokens = schemeTokens(name);
    expect(Object.keys(tokens).sort(), name).toEqual([...keys].sort());
  }
  for (const [name, colors] of Object.entries(expected)) {
    const tokens = schemeTokens(name);
    for (const [key, value] of Object.entries(colors)) expect(tokens[key], `${name} ${key}`).toBe(value);
  }
  expect(schemeTokens("TokyoNight Night")["selected-row"]).toBe("283457");
  expect(schemeTokens("TokyoNight")["selected-row"]).toBe("33467c");
});

for (const name of ["OLED Black", "Pure White", "Solarized-dark", "Urple", "Grok Day", "Hardcore", "GitHub", "Nord Light",
  "Cyberpunk", "Adventure Time", "Alien Blood", "Black Metal", "C64", "Django",
  "Catppuccin Mocha", "Catppuccin Latte", "Dracula+", "iTerm2 Default",
  "Noctis Lilac", "Typomagical Ficus Ruby", "Kanagawa Lotus", "Miasma"]) {
  test(`${name} takes precedence over saved and system appearance`, async ({ page }) => {
    const light = lightSchemes.has(name);
    const colors = schemeTokens(name);
    await page.emulateMedia({ colorScheme: light ? "dark" : "light" });
    await setScheme(page, name);
    await page.evaluate((light) => {
      localStorage.setItem("glassify:appearance", light ? "dark" : "light");
      document.body.insertAdjacentHTML("beforeend", '<div id="lyrics-cinema"><p style="--lyrics-color-background:black;--lyrics-color-active:transparent">Lyrics</p></div>');
    }, light);
    await page.addScriptTag({ path: join(theme, "theme.js") });
    const root = page.locator("html");
    await expect(root).toHaveCSS("color-scheme", light ? "light" : "dark");
    await expect(root).toHaveCSS("--spice-main", "#" + colors.main);
    await expect(root).toHaveCSS("--spice-accent", "#" + colors.accent);
    await expect(page.locator("#lyrics-cinema p")).toHaveCSS("--lyrics-color-active", "#" + colors.text);
    await expect(page.locator(".Root__top-container")).toHaveCSS("--content-dim", light ? "0%" : "15%");
    await page.emulateMedia({ colorScheme: light ? "light" : "dark" });
    await expect(root).toHaveCSS("--spice-main", "#" + colors.main);
    expect(await page.evaluate(() => localStorage.getItem("glassify:appearance"))).toBe(light ? "dark" : "light");
  });
}

test("kana selects Japanese Han per lyric block, including reused lines and translations", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    document.body.lang = "zh-CN";
    document.body.insertAdjacentHTML("beforeend", `
      <section data-testid="lyrics-container">
        <div dir="auto"><div id="original"><span>この</span><span id="han">世界教科書</span></div>
          <div id="translation">世界的教科书</div></div>
        <p lang="ja">昨日</p>
      </section>
      <aside data-testid="lyrics-npv-section"><p>飛ばし読み</p></aside>
      <div id="lyrics-cinema"><p>ついに時は来た</p></div>`);
  });
  const jp = /^"GenRyuMin2 JP",/;
  const cn = /Songti SC/;
  for (const selector of ["#han", "p[lang=ja]", "aside p", "#lyrics-cinema p"]) {
    await expect(page.locator(selector)).toHaveCSS("font-family", jp);
  }
  await expect(page.locator("#translation")).toHaveCSS("font-family", cn);
  await page.locator("#original").evaluate((line) => line.textContent = "序章");
  await expect(page.locator("#original")).toHaveCSS("font-family", cn);
  await page.locator("#original").evaluate((line) => line.firstChild.data = "序章の序章");
  await expect(page.locator("#original")).toHaveCSS("font-family", jp);
});

test("UI follows language tags rather than kana while lyrics still detect Japanese", async ({ page }) => {
  await page.evaluate(() => {
    document.body.lang = "zh-CN";
    localStorage.setItem("glassify:font:ui-ja", "GenRyuMin2 PJP");
    localStorage.setItem("glassify:font:mono", "SF Mono");
    localStorage.setItem("glassify:font:lyrics-ja", "Hiragino Mincho ProN");
    document.body.insertAdjacentHTML("beforeend", `
      <section data-testid="album-page" lang="ja-JP"><div data-testid="entityTitle"><h1>東京の夜 2026</h1></div></section>
      <div class="main-trackList-rowTitle"><span dir="auto">世界</span><span dir="auto" id="kana">の</span><span>終焉 ABC</span></div>
      <span class="main-trackList-rowDuration">3:40</span>
      <button lang="ja">東京 ABC</button><span lang="zh-TW">音樂</span>
      <section data-testid="lyrics-container"><p>東京の夜</p></section>`);
  });
  await loadAppearance(page);
  const jp = /^"GenRyuMin2 PJP",/;
  await expect(page.locator("h1")).toHaveCSS("font-family", jp);
  await expect(page.locator("button[lang=ja]")).toHaveCSS("font-family", jp);
  await expect(page.locator(".main-trackList-rowTitle span:first-child")).toHaveCSS("font-family", /^SpotifyMixUI/);
  await expect(page.locator("#kana")).toHaveCSS("font-family", /^SpotifyMixUI/);
  await expect(page.locator(".main-trackList-rowDuration")).toHaveCSS("font-family", /^"SF Mono"/);
  await expect(page.locator("span[lang=zh-TW]")).toHaveCSS("font-family", /PingFang TC/);
  await expect(page.locator("section p")).toHaveCSS("font-family", /^"Hiragino Mincho ProN"/);
  const title = page.locator(".main-trackList-rowTitle");
  await title.evaluate((el) => el.textContent = "カナと漢字");
  await expect(title).toHaveCSS("font-family", /^SpotifyMixUI/);
  await title.evaluate((el) => el.lang = "ja");
  await expect(title).toHaveCSS("font-family", jp);
  await title.evaluate((el) => el.removeAttribute("lang"));
  await expect(title).toHaveCSS("font-family", /^SpotifyMixUI/);
});

test("traditional lyrics keep shared Han and split words together across lyric surfaces", async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem("glassify:font:lyrics-hans", "PingFang SC");
    localStorage.setItem("glassify:font:lyrics-hant", "GenRyuMin2 TC");
    document.body.lang = "zh-CN";
    for (const attr of ['data-testid="lyrics-container"', 'data-testid="lyrics-npv-section"', 'id="lyrics-cinema"']) {
      document.body.insertAdjacentHTML("beforeend", `<section ${attr}>
        <div>別再說是誰的錯</div><div>讓一切成灰</div>
        <div><span>一切難以</span><span>挽回</span></div>
        <div class="neutral">一切成灰</div><div lang="zh-CN">一切成灰</div>
        <div>这首歌</div></section>`);
    }
  });
  await loadAppearance(page);
  for (const root of ["[data-testid=lyrics-container]", "[data-testid=lyrics-npv-section]", "#lyrics-cinema"]) {
    const section = page.locator(root);
    for (const line of await section.locator("div:nth-child(-n+4), span").all()) {
      await expect(line).toHaveCSS("font-family", /^system-ui, "GenRyuMin2 TC"/);
    }
    for (const line of await section.locator("div:nth-child(n+5)").all()) {
      await expect(line).toHaveCSS("font-family", /^system-ui, "PingFang SC"/);
    }
    await section.evaluate((node) => node.innerHTML = "<div>让一切成灰</div><div>一切成灰</div>");
    await expect(section.locator("div").last()).toHaveCSS("font-family", /^system-ui, "PingFang SC"/);
  }
});

test("lyric edits rebalance shared Han, respect lang changes and clean up replaced roots", async ({ page }) => {
  await start(page);
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `
    <section data-testid="lyrics-container"><p><span>難</span><span>以</span></p><p>一切成灰</p></section>
    <section style="--lyrics-color-background:black;--lyrics-color-active:white"><p>誰も</p></section>`));
  const root = page.getByTestId("lyrics-container");
  const word = root.locator("span").first();
  const shared = root.locator("p").last();
  const attr = "data-glass-lyric-script";
  await expect(shared).toHaveAttribute(attr, "hant");
  await word.evaluate(el => { el.firstChild.data = "难"; });
  await expect(shared).toHaveAttribute(attr, "hans");
  await word.evaluate(el => { el.textContent = "誰も"; });
  await expect(root.locator("p").first()).toHaveAttribute(attr, "ja");
  await expect(shared).not.toHaveAttribute(attr);
  await shared.evaluate(el => { el.lang = "ja"; });
  await expect(shared).toHaveAttribute(attr, "ja");
  await shared.evaluate(el => el.removeAttribute("lang"));
  await expect(shared).not.toHaveAttribute(attr);
  await root.evaluate(el => { window.oldRoot = el; el.outerHTML = '<section data-testid="lyrics-container"><p>让</p></section>'; });
  await expect(root.locator("p")).toHaveAttribute(attr, "hans");
  expect(await page.evaluate(() => oldRoot.querySelector("[data-glass-lyric-script]") === null)).toBe(true);
  await expect(page.locator('section[style*="--lyrics-color-background"] p')).toHaveAttribute(attr, "ja");
});

test("lyrics follow moved words, lang boundaries and late cinema panels without stale votes", async ({ page }) => {
  await start(page);
  const shell = page.locator(".Root__top-container");
  await shell.evaluate(el => el.append(document.createElement("section")));
  const panel = shell.locator(":scope > section");
  await panel.evaluate(el => el.innerHTML = `<div style="--lyrics-color-background:black;--lyrics-color-active:white">
    <p><span>難</span><span>誰</span></p><p>让</p><p>一切成灰</p></div>`);
  const scripts = () => panel.locator("p, span").evaluateAll(nodes => nodes.map(el => el.dataset.glassLyricScript ?? null));
  expect(await scripts()).toEqual(["hant", null, null, "hans", null]);
  await panel.evaluate(el => {
    const [first, second] = el.querySelectorAll("p");
    second.replaceChildren(first.firstChild);
    first.firstChild.lang = "ja";
  });
  expect(await scripts()).toEqual([null, "ja", "hant", null, "hant"]);
  await panel.locator("span").first().evaluate(el => el.removeAttribute("lang"));
  await panel.locator("span").last().evaluate(el => el.firstChild.data = " ");
  expect(await scripts()).toEqual(["hant", null, null, null, "hant"]);
  await panel.locator("p").first().evaluate(el => el.replaceChildren());
  expect(await scripts()).toEqual([null, null, null, null]);
  await panel.locator("span").evaluate(el => el.replaceChildren("让"));
  expect(await scripts()).toEqual([null, "hans", null, "hans"]);
  await panel.evaluate(el => { window.oldPanel = el; el.remove(); });
  expect(await page.evaluate(() => oldPanel.querySelector("[data-glass-lyric-script]") === null)).toBe(true);
});

test("Japanese lyrics keep one Mincho family across highlighted words and weights", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    document.body.lang = "zh-CN";
    document.body.insertAdjacentHTML("beforeend", `
      <section data-testid="lyrics-container">
        <div id="idle">誰もが</div>
        <div id="active" class="MFEBmMwUCW5Qmg8VwGim xp5WpqjB3u9hFHWKn2aE">
          <span dir="auto">誰</span><span dir="auto">もが</span><span>、カナ ABC 12</span>
        </div>
        <p lang="ja-JP">東京</p>
        <p id="translated">每个人</p>
      </section>`);
  });
  for (const selector of ["#idle", "#active span:first-child", "#active span:nth-child(2)", "#active span:last-child", "p[lang=ja-JP]"]) {
    await expect(page.locator(selector)).toHaveCSS("font-family", /^"GenRyuMin2 JP",/);
  }
  await expect(page.locator("#idle")).toHaveCSS("font-weight", "400");
  await expect(page.locator("#active span").first()).toHaveCSS("font-weight", "700");
  await expect(page.locator("#translated")).not.toHaveCSS("font-family", /GenRyuMin2 JP/);
});

test("reset restores Spotify's own interface, heading and time styles without changing lyrics", async ({ page }) => {
  await page.addStyleTag({ content: `body { font-family: SpotifyMixUI }
    h1 { font-family: SpotifyMixUITitle } .main-trackList-number { font-family: SpotifyMixUI }` });
  await page.evaluate(() => {
    localStorage.setItem("glassify:font:ui", "SF Pro");
    localStorage.setItem("glassify:font:title", "New York");
    localStorage.setItem("glassify:font:mono", "SF Mono");
    localStorage.setItem("glassify:font:lyrics", "Georgia");
    document.body.insertAdjacentHTML("beforeend", `<div data-testid="lyrics-container"><p>Lyrics</p></div>`);
  });
  await loadAppearance(page);
  await page.evaluate(() => {
    for (const type of ["album", "playlist", "artist"]) {
      document.body.insertAdjacentHTML("beforeend", `<section data-testid="${type}-page">
        <div data-testid="entity-header"><span data-testid="entityTitle"><h1 id="${type}">Title</h1></span></div>
      </section>`);
    }
    document.body.insertAdjacentHTML("beforeend", `<div class="main-trackList-number">12</div>
      <div class="main-trackList-rowTitle">Song</div><div class="main-trackList-rowDuration">3:20</div>
      <span data-testid="playback-position">0:15</span><span data-testid="playback-duration">3:20</span>`);
  });
  for (const selector of ["#album", "#playlist"]) {
    await expect(page.locator(selector)).toHaveCSS("font-variation-settings", '"opsz" 32');
    await expect(page.locator(selector)).toHaveCSS("font-family", /Glassify New York/);
  }
  await expect(page.locator("#artist")).toHaveCSS("font-family", "SpotifyMixUITitle");
  await expect(page.locator(".main-trackList-rowTitle")).toHaveCSS("font-family", /^system-ui/);
  for (const selector of [".main-trackList-number", ".main-trackList-rowDuration", "[data-testid=playback-position]", "[data-testid=playback-duration]"]) {
    await expect(page.locator(selector)).toHaveCSS("font-family", /^"SF Mono"/);
  }
  await page.evaluate(() => {
    for (const menu of window.fontsMenu.filter((group) => group.items && !group.label.startsWith("Lyrics"))) {
      menu.items.find((item) => item.label === "Reset to Default").choose();
    }
  });
  await expect(page.locator("#album")).toHaveCSS("font-family", "SpotifyMixUITitle");
  await expect(page.locator(".main-trackList-number")).toHaveCSS("font-family", "SpotifyMixUI");
  await expect(page.locator(".main-trackList-rowTitle")).toHaveCSS("font-family", "SpotifyMixUI");
  await expect(page.locator("[data-testid=lyrics-container] p")).toHaveCSS("font-family", /^Georgia,/);
});

test("system interface and lyrics with Songti for Chinese lyrics", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("glassify:font:ui", "SF Pro"));
  await loadAppearance(page);
  await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", `
      <div id="ui-hans" lang="zh-CN">界面简体 123</div>
      <div id="ui-hant" lang="zh-TW">介面繁體 123</div>
      <div id="ui-hant-hk" lang="zh-HK">介面繁體 123</div>
      <div id="ui-hant-mo" lang="zh-MO">介面繁體 123</div>
      <div id="ui-ja" lang="ja">日本語 123</div>
      <section data-testid="lyrics-container" id="lyrics-cn">
        <p id="lyric-latin">Hello 123</p>
        <div id="lyric-idle" class="MFEBmMwUCW5Qmg8VwGim tixQoLB1xUrPglVJ91J4">Hello 123</div>
        <div id="lyric-active" class="MFEBmMwUCW5Qmg8VwGim xp5WpqjB3u9hFHWKn2aE">Hello 123</div>
        <p id="lyric-hans">简体歌词</p>
        <p id="lyric-hant-mo" lang="zh-MO">繁體歌詞</p>
        <p id="script-hant">這世界只有我們</p>
        <div id="script-lines"><span>這</span><span>樣</span></div>
      </section>
      <section data-testid="lyrics-container" id="lyrics-tw" lang="zh-TW">
        <p id="lyric-hant">繁體歌詞</p>
      </section>
      <section data-testid="lyrics-container" id="lyrics-mixed">
        <p lang="zh-HK" id="lyric-hant-hk">繁體歌詞</p>
      </section>`);
  });
  await expect(page.locator("#ui-hans")).toHaveCSS("font-family", /PingFang SC.*PingFang TC/);
  await expect(page.locator("#ui-ja")).toHaveCSS("font-family", /Hiragino Sans/);
  await expect(page.locator("#ui-hans")).toHaveCSS("font-family", /^system-ui/);
  await expect(page.locator("#lyric-latin")).toHaveCSS("font-family", /^system-ui, "Songti SC"/);
  await expect(page.locator("#lyric-idle")).toHaveCSS("font-weight", "400");
  await expect(page.locator("#lyric-active")).toHaveCSS("font-weight", "700");
  await expect(page.locator("#lyric-hans")).toHaveCSS("font-family", /Songti SC.*PingFang SC/);
  for (const id of ["#ui-hant", "#lyric-hant", "#script-hant", "#script-lines"]) {
    await expect(page.locator(id)).toHaveCSS("font-family", /PingFang TC.*PingFang SC/);
  }
  for (const region of ["HK", "MO"]) {
    await expect(page.locator(`#ui-hant-${region.toLowerCase()}`)).toHaveCSS("font-family", new RegExp(`PingFang ${region}.*PingFang TC`));
    await expect(page.locator(`#lyric-hant-${region.toLowerCase()}`)).toHaveCSS("font-family", /Songti SC.*PingFang TC/);
  }
});

test("fullscreen lyrics detect kana while regular lyrics remain mounted", async ({ page }) => {
  await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", `
      <section id="regular" style="--lyrics-color-background:black;--lyrics-color-active:white">
        <p>ついに時は来た</p>
      </section>
      <div id="lyrics-cinema"></div>`);
  });
  await start(page);
  const jp = /^"GenRyuMin2 JP",/;
  await expect(page.locator("#regular p")).toHaveCSS("font-family", jp);

  await page.locator("#lyrics-cinema").evaluate((root) => {
    root.innerHTML = `<section style="--lyrics-color-background:black;--lyrics-color-active:white">
      <p>この世界の教科書</p>
    </section>`;
  });
  await expect(page.locator("#lyrics-cinema p")).toHaveCSS("font-family", jp);
  await expect(page.locator("#regular p")).toHaveCSS("font-family", jp);
});
