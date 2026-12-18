(() => {
  function syncWindowFocus() {
    document.documentElement.toggleAttribute("data-glass-inactive", !document.hasFocus());
  }
  window.addEventListener("focus", syncWindowFocus);
  window.addEventListener("blur", syncWindowFocus);
  syncWindowFocus();

  // Spotify can replace a whole panel. Once mounted, watch only its ancestor
  // chain, not every mutation inside the panel.
  function watchSlot(root, selector, mount, direct = false) {
    let current, cleanup;
    const observer = new MutationObserver((records) => {
      if (current) {
        if (!root.contains(current)) bind(root.querySelector(selector));
        return;
      }
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || !root.contains(node)) continue;
          const match = node.matches(selector) ? node : !direct && node.querySelector(selector);
          if (match) return bind(match);
        }
      }
    });

    function bind(element) {
      observer.disconnect();
      cleanup?.();
      current = element;
      cleanup = null;
      if (!element) {
        observer.observe(root, { childList: true, subtree: !direct });
        return;
      }
      for (let node = element; node !== root; node = node.parentNode) {
        observer.observe(node.parentNode, { childList: true });
      }
      cleanup = mount(element);
    }

    bind(root.querySelector(selector));
    return () => {
      observer.disconnect();
      cleanup?.();
    };
  }

  // Spotify can omit lang and split one lyric across several inline words.
  // Keep the original and translation in separate blocks, even in the same row.
  function watchLyricLanguage(root) {
    const kana = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
    const marker = "data-glass-lyric-ja";
    function refresh() {
      const japanese = new Set();
      const text = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (text.nextNode()) {
        if (!kana.test(text.currentNode.data)) continue;
        let line = text.currentNode.parentElement;
        while (line !== root && line.parentElement !== root && line.matches("span:not([lang]):not([dir])")) {
          line = line.parentElement;
        }
        japanese.add(line);
      }
      for (const line of marked) {
        if (!japanese.has(line)) line.removeAttribute(marker);
      }
      for (const line of japanese) line.toggleAttribute(marker, true);
      marked = japanese;
    }

    let marked = new Set();
    const observer = new MutationObserver(refresh);
    observer.observe(root, { childList: true, characterData: true, subtree: true });
    refresh();
    return () => {
      observer.disconnect();
      for (const line of marked) line.removeAttribute(marker);
    };
  }

  // Spotify's lyric colors come from the album. Keep them over Solarized
  // backgrounds unless they are too hard to read (WCAG large-text 3:1).
  let colorProbe;
  function parseColor(value) {
    if (!value) return null;
    if (!colorProbe) {
      colorProbe = document.createElement("span");
      colorProbe.hidden = true;
      document.documentElement.append(colorProbe);
    }
    colorProbe.style.color = "";
    colorProbe.style.color = value;
    if (!colorProbe.style.color) return null;
    const match = getComputedStyle(colorProbe).color.match(
      /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/,
    );
    if (!match) return null;
    const alpha =
      match[4] === undefined ? 1 : match[4].endsWith("%") ? parseFloat(match[4]) / 100 : Number(match[4]);
    return [Number(match[1]), Number(match[2]), Number(match[3]), alpha];
  }

  function luminance([red, green, blue]) {
    const [r, g, b] = [red, green, blue].map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(foreground, background) {
    const alpha = foreground[3] ?? 1;
    const mixed = [0, 1, 2].map((i) => foreground[i] * alpha + background[i] * (1 - alpha));
    const a = luminance(mixed);
    const b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  function lyricBackground(element, scope) {
    const style = getComputedStyle(element);
    const names = scope === "cinema" ? ["--spice-main"] : ["--spice-main-elevated", "--spice-main"];
    for (const name of names) {
      const color = parseColor(style.getPropertyValue(name).trim());
      if (color) return color;
    }
    return parseColor(scope === "cinema" ? "#002b36" : "#073642");
  }

  function watchLyricContrast(root, scope) {
    const selector = '[style*="--lyrics-color-background"], [style*="--lyrics-color-active"]';
    let marked = new Set();
    function refresh() {
      const targets = new Set();
      if (root.matches(selector)) targets.add(root);
      for (const element of root.querySelectorAll(selector)) targets.add(element);
      for (const element of targets) {
        const background = lyricBackground(element, scope);
        const colors = ["--lyrics-color-active", "--lyrics-color-inactive", "--lyrics-color-passed"]
          .map((name) => parseColor(element.style.getPropertyValue(name)))
          .filter(Boolean);
        const conflict = Boolean(background) && colors.some((color) => contrastRatio(color, background) < 3);
        const lightBackground = Boolean(background) && luminance(background) > 0.5;
        element.toggleAttribute("data-glass-lyric-white", conflict && !lightBackground);
        element.toggleAttribute("data-glass-lyric-dark", conflict && lightBackground);
      }
      for (const element of marked) {
        if (targets.has(element)) continue;
        element.removeAttribute("data-glass-lyric-white");
        element.removeAttribute("data-glass-lyric-dark");
      }
      marked = targets;
    }

    const observer = new MutationObserver(refresh);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
    refresh();
    return () => {
      observer.disconnect();
      for (const element of marked) {
        element.removeAttribute("data-glass-lyric-white");
        element.removeAttribute("data-glass-lyric-dark");
      }
    };
  }

  function start(attempt = 0) {
    const api = globalThis.Spicetify;
    const routes = api?.Platform?.History;
    const player = api?.Player;
    if (
      !routes?.location ||
      !routes.listen ||
      !api.Platform.PlayerAPI?.getState ||
      !player?.formatTime ||
      !player.addEventListener ||
      !player.removeEventListener
    ) {
      if (attempt < 100) setTimeout(start, 300, attempt + 1);
      else console.warn("Glassify: Spotify APIs unavailable after 30 seconds");
      return;
    }

    const main = parseColor(getComputedStyle(document.documentElement).getPropertyValue("--spice-main").trim());
    document.documentElement.toggleAttribute("data-glass-light", main && luminance(main) > 0.5);

    watchCanvas();
    for (const selector of [
      '[data-testid="lyrics-container"]',
      '[data-testid="lyrics-npv-section"]',
      '#lyrics-cinema',
      '[style*="--lyrics-color-background:"][style*="--lyrics-color-active:"]',
    ]) {
      watchSlot(document.body, selector, watchLyricLanguage);
    }
    for (const [selector, scope] of [
      ["#lyrics-cinema", "cinema"],
      ['[style*="--lyrics-color-messaging"]', "cinema"],
      ['[data-testid="lyrics-npv-section"]', "sidebar"],
    ]) {
      watchSlot(document.body, selector, (root) => watchLyricContrast(root, scope));
    }
    document.addEventListener(
      "click",
      (event) => {
        const artwork = event.target.closest('button[value="artwork"][role="radio"][aria-checked="true"]');
        if (!artwork) return;
        // Spotify groups More, Full screen and Minimize together in the cinema header.
        const header = artwork.closest('[style*="--header-text-color"]');
        const minimize = header?.querySelector('button[aria-haspopup="menu"] + button + button:last-child');
        if (minimize) {
          event.stopPropagation();
          minimize.click();
        }
      },
      true,
    );
    watchSlot(document.documentElement, ".Root__top-container", (shell) => {
      const stopLibrary = watchSlot(
        shell,
        ".Root__nav-bar",
        (sidebar) => {
          const attach = (history) => setupLibrary(shell, sidebar, history, routes);
          return watchSlot(
            shell,
            ".Root__globalNav",
            (nav) => watchSlot(nav, ".main-globalNav-historyButtons", attach),
            true,
          );
        },
        true,
      );
      const stopRight = watchSlot(
        shell,
        ".Root__right-sidebar",
        (sidebar) =>
          watchSlot(
            sidebar,
            ".Root__right-sidebar > .LayoutResizer__inline-start input[type=range]",
            maximizePanel,
          ),
        true,
      );
      const stopPlayer = watchSlot(
        shell,
        ".Root__now-playing-bar",
        (bar) =>
          watchSlot(bar, ".main-nowPlayingBar-nowPlayingBar", (player) => setupPlayerMode(player, shell)),
        true,
      );
      return () => {
        stopLibrary();
        stopRight();
        stopPlayer();
      };
    });
  }

  function maximizePanel(range) {
    if (!range.max || range.value === range.max) return;
    // Notify Spotify through its controlled slider so the layout and drag handle agree.
    range.valueAsNumber = Number(range.max);
    range.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function setupLibrary(shell, sidebar, history, routes) {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "glass-library-toggle";
    if (sidebar.id) toggle.setAttribute("aria-controls", sidebar.id);
    toggle.innerHTML = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <rect x="3" y="4" width="18" height="16" rx="3"/><path fill="currentColor" stroke="none"/>
      </svg>`;
    const panel = toggle.querySelector("path");
    const zh = document.documentElement.lang.startsWith("zh");
    function updateToggle() {
      const width = sidebar.offsetWidth;
      const wide = width >= 121;
      shell.toggleAttribute("data-library-open", wide);
      shell.style.setProperty("--library-width", `${width}px`);
      panel.setAttribute("d", !width ? "" : wide ? "M6 6h7v12H6z" : "M6 6h3v12H6z");
      toggle.setAttribute("aria-expanded", String(!sidebar.hidden));
      toggle.title = zh
        ? `左击${width && !wide ? "隐藏" : "打开"}窄栏 · 右击${wide ? "隐藏" : "打开"}宽栏`
        : `Click to ${width && !wide ? "hide" : "show"} covers · Right-click to ${wide ? "hide" : "show"} library`;
      toggle.setAttribute("aria-label", toggle.title);
    }
    function selectLibrary(wide) {
      const collapsed = sidebar.querySelector(".main-yourLibraryX-headerIsCollapsed");
      const changeWidth = Boolean(collapsed) === wide;
      sidebar.hidden = !sidebar.hidden && !changeWidth;
      if (changeWidth) sidebar.querySelector(".main-yourLibraryX-collapseButton button")?.click();
      updateToggle();
    }
    toggle.addEventListener("click", (event) => selectLibrary(event.shiftKey));
    toggle.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
      selectLibrary(true);
    });
    const size = new ResizeObserver(updateToggle);
    size.observe(sidebar, { box: "border-box" });
    history.prepend(toggle);
    updateToggle();

    let previousPath = routes.location.pathname;
    const unlisten = routes.listen(({ pathname }) => {
      if (pathname === previousPath) return;
      previousPath = pathname;
      if (!sidebar.hidden && /^\/(playlist|artist|album)\/[^/]+/.test(pathname)) {
        sidebar.hidden = true;
        updateToggle();
      }
    });
    return () => {
      unlisten();
      size.disconnect();
      toggle.remove();
      shell.removeAttribute("data-library-open");
      shell.style.removeProperty("--library-width");
    };
  }

  // Only Spotify's muted, looping Now Playing artwork belongs to the theme.
  function watchCanvas() {
    const selector = ".Root__right-sidebar [data-npv-root] video[loop][playsinline]";
    let canvas, suspendedSrc;
    let visible = true;
    const viewport = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target !== canvas) continue;
        visible = entry.isIntersecting;
        sync();
      }
    });
    const panel = new MutationObserver(sync);

    function sync() {
      if (!canvas) return;
      if (!canvas.isConnected || !canvas.matches(selector)) {
        viewport.disconnect();
        panel.disconnect();
        canvas = suspendedSrc = null;
        return;
      }
      if (!canvas.muted || canvas.controls || canvas === document.pictureInPictureElement) return;
      if (document.hidden || !visible || canvas.closest('[aria-hidden="true"]')) {
        if (!canvas.paused) {
          suspendedSrc = canvas.srcObject ?? canvas.currentSrc;
          canvas.pause();
        }
      } else if (suspendedSrc) {
        const resume =
          suspendedSrc === (canvas.srcObject ?? canvas.currentSrc) &&
          Spicetify.Platform.PlayerAPI.getState()?.isPaused === false;
        suspendedSrc = null;
        if (resume && canvas.paused) {
          canvas.play().catch((error) => {
            if (error.name !== "AbortError") console.warn("Canvas resume failed", error);
          });
        }
      }
    }

    function watch(video) {
      if (!video?.matches(selector) || !video.muted || video.controls) return;
      if (canvas !== video) {
        viewport.disconnect();
        panel.disconnect();
        canvas = video;
        suspendedSrc = null;
        visible = true;
        viewport.observe(video);
        const peek = video.closest(".Root__right-sidebar-peekContent");
        if (peek) panel.observe(peek, { attributeFilter: ["aria-hidden"] });
      }
      sync();
    }

    document.addEventListener("play", ({ target }) => watch(target), true);
    document.addEventListener("visibilitychange", sync);
    watch(document.querySelector(selector));
  }

  function watchPreview(shell, player) {
    function attach(preview) {
      function syncColor() {
        player.style.setProperty(
          "--preview-color",
          preview.style.getPropertyValue("--lyrics-color-background"),
        );
      }
      const colors = new MutationObserver(syncColor);
      colors.observe(preview, { attributeFilter: ["style"] });
      syncColor();
      return () => {
        colors.disconnect();
        player.style.removeProperty("--preview-color");
      };
    }
    return watchSlot(
      shell,
      ".Root__right-sidebar",
      (sidebar) =>
        watchSlot(sidebar, "[data-npv-root]", (panel) =>
          watchSlot(panel, '[data-testid="lyrics-npv-section"]', attach),
        ),
      true,
    );
  }

  function watchCaption(player) {
    const caption = document.createElement("span");
    caption.className = "glass-track-caption";
    caption.setAttribute("aria-hidden", "true");
    player.append(caption);
    const stop = watchSlot(player, ".main-nowPlayingBar-left", (left) => {
      function update() {
        const title = left.querySelector('[data-testid="context-item-link"]')?.textContent.trim();
        const artist = left.querySelector('[data-testid="now-playing-widget-v2-byline"]')?.textContent.trim();
        const text = [artist, title].filter(Boolean).join(" - ");
        if (caption.textContent !== text) caption.textContent = text;
      }
      const observer = new MutationObserver(update);
      observer.observe(left, { childList: true, subtree: true, characterData: true });
      update();
      return () => {
        observer.disconnect();
        caption.textContent = "";
      };
    });
    return () => {
      stop();
      caption.remove();
    };
  }

  function setupPlayerMode(player, shell) {
    const key = "glassify:player-mode";
    const modes = ["fixed", "auto", "compact"];
    const zh = document.documentElement.lang.startsWith("zh");
    const labels = zh ? ["固定", "自动隐藏", "收缩"] : ["Fixed", "Auto-hide", "Compact"];
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "glass-player-mode";

    const stopProgress = watchSlot(player, ".playback-bar", (bar) => attachTooltip(player, bar));
    let stopPreview, stopCaption, nextMode;
    function setMode(mode) {
      if (mode === player.dataset.playerMode && nextMode) return;
      const index = modes.indexOf(mode);
      const nextIndex = (index + 1) % modes.length;
      nextMode = modes[nextIndex];
      const next = labels[nextIndex];
      player.dataset.playerMode = mode;
      stopPreview?.();
      stopCaption?.();
      stopPreview = mode === "compact" ? watchPreview(shell, player) : null;
      stopCaption = mode === "compact" ? watchCaption(player) : null;
      toggle.title = zh
        ? `播放栏：${labels[index]}。点击切换到${next}`
        : `Player: ${labels[index]}. Switch to ${next}`;
      toggle.setAttribute("aria-label", toggle.title);
      syncScroll();
    }

    function syncScroll() {
      if (!document.hidden && player.dataset.playerMode === "auto") {
        document.addEventListener("scroll", onScroll, { capture: true, passive: true });
      } else {
        document.removeEventListener("scroll", onScroll, true);
        clearTimeout(timer);
        player.removeAttribute("data-glass-scrolling");
      }
    }
    let timer;
    function onScroll({ target }) {
      if (!target.closest?.(".Root__main-view, .Root__right-sidebar, .Root__nav-bar, .over-cinema-scroll"))
        return;
      if (!player.hasAttribute("data-glass-scrolling")) player.setAttribute("data-glass-scrolling", "");
      clearTimeout(timer);
      timer = setTimeout(() => player.removeAttribute("data-glass-scrolling"), 180);
    }
    const saved = localStorage.getItem(key);
    let preferred = modes.includes(saved)
      ? saved
      : localStorage.getItem("glassify:player-auto-hide") === "true"
        ? "auto"
        : "fixed";
    function syncLibrary() {
      setMode(shell.hasAttribute("data-library-open") ? "compact" : preferred);
    }
    const library = new MutationObserver(syncLibrary);
    library.observe(shell, { attributeFilter: ["data-library-open"] });
    toggle.addEventListener("click", () => {
      preferred = nextMode;
      setMode(preferred);
      localStorage.setItem(key, preferred);
    });
    document.addEventListener("visibilitychange", syncScroll);
    syncLibrary();
    player.append(toggle);
    return () => {
      library.disconnect();
      stopCaption?.();
      stopPreview?.();
      stopProgress();
      clearTimeout(timer);
      document.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("visibilitychange", syncScroll);
      toggle.remove();
    };
  }

  function attachTooltip(container, progBar) {
    const tooltip = document.createElement("div");
    tooltip.className = "prog-tooltip";
    progBar.append(tooltip);

    const stopTiming = watchSlot(progBar, 'input[type="range"]', (range) => {
      function updateTiming() {
        const steps = Math.ceil((2000 * progBar.offsetWidth * devicePixelRatio) / Number(range.max));
        progBar.style.setProperty(
          "--progress-timing",
          steps > 0 && steps < 30 ? `steps(${Math.max(8, steps)})` : "linear",
        );
      }

      // The native range stores milliseconds. Its value property rounds to
      // podcast seek steps, so read the unrounded attribute instead.
      let last = Number(range.getAttribute("value"));
      let time = performance.now();
      let hovered = false;

      function updateTooltip() {
        const duration = Number(range.max);
        const { formatTime } = Spicetify.Player;
        tooltip.style.setProperty("--progress", duration > 0 ? `${(last * 100) / duration}%` : "0%");
        tooltip.textContent = `${formatTime(last)} / ${formatTime(duration)}`;
      }
      function syncHover() {
        hovered = !document.hidden && progBar.matches(":hover");
        if (hovered) updateTooltip();
      }
      progBar.addEventListener("pointerenter", syncHover);
      progBar.addEventListener("pointerleave", syncHover);
      document.addEventListener("visibilitychange", syncHover);
      syncHover();

      function onTrackChange() {
        progBar.toggleAttribute("data-glass-jump", true);
      }
      Spicetify.Player.addEventListener("songchange", onTrackChange);
      const changes = new MutationObserver((records) => {
        const durationChanged = records.some((record) => record.attributeName === "max");
        if (durationChanged) updateTiming();
        const now = performance.now();
        const value = Number(range.getAttribute("value"));
        // Allow normal playback up to 3x, but not a seek after a long pause.
        const limit = Math.min(3500, (now - time) * 3 + 500);
        const jump = durationChanged || value < last || value - last > limit;
        progBar.toggleAttribute("data-glass-jump", jump);
        last = value;
        time = now;
        if (hovered) updateTooltip();
      });
      const size = new ResizeObserver(updateTiming);
      size.observe(progBar);
      changes.observe(range, { attributeFilter: ["max", "value"] });
      return () => {
        size.disconnect();
        changes.disconnect();
        progBar.removeEventListener("pointerenter", syncHover);
        progBar.removeEventListener("pointerleave", syncHover);
        document.removeEventListener("visibilitychange", syncHover);
        Spicetify.Player.removeEventListener("songchange", onTrackChange);
        progBar.removeAttribute("data-glass-jump");
      };
    });

    function syncVisibility() {
      container.toggleAttribute("data-glass-hidden", document.hidden);
    }
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => {
      stopTiming();
      document.removeEventListener("visibilitychange", syncVisibility);
      tooltip.remove();
    };
  }

  start();
})();
