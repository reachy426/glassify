function waitForElement(els, func, timeout = 100) {
  const queries = els.map((el) => document.querySelector(el));
  if (queries.every((a) => a)) {
    func(queries);
  } else if (timeout > 0) {
    setTimeout(waitForElement, 300, els, func, --timeout);
  }
}

let DribbblishShared = {};

function syncWindowFocus() {
  document.documentElement.toggleAttribute("data-glass-inactive", !document.hasFocus());
}
window.addEventListener("focus", syncWindowFocus);
window.addEventListener("blur", syncWindowFocus);
syncWindowFocus();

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
        suspendedSrc = canvas.currentSrc;
        canvas.pause();
      }
    } else if (suspendedSrc) {
      const resume = suspendedSrc === canvas.currentSrc && Spicetify.Player.isPlaying();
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

// back shadow
waitForElement([".Root__top-container"], ([topContainer]) => {
  const shadow = document.createElement("div");
  shadow.id = "dribbblish-back-shadow";
  topContainer.prepend(shadow);
});

function watchLibraryFade(nav) {
  waitForElement([`${nav} .os-viewport.os-viewport-native-scrollbars-invisible`], ([node]) => {
    node.setAttribute("fade", "bottom");
    node.addEventListener("scroll", () => {
      const top = node.scrollTop;
      const fade = top === 0 ? "bottom" : top === node.scrollHeight - node.clientHeight ? "top" : "full";
      if (node.getAttribute("fade") !== fade) node.setAttribute("fade", fade);
    }, { passive: true });
  });
}

watchLibraryFade(".main-navBar-mainNav");

waitForElement([".Root__nav-bar, #Desktop_LeftSidebar_Id"], ([sidebar]) => {
  const shell = sidebar.closest(".Root__top-container");
  waitForElement([".main-globalNav-historyButtons"], ([history]) => {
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
    toggle.addEventListener("click", event => selectLibrary(event.shiftKey));
    toggle.addEventListener("contextmenu", event => {
      event.preventDefault();
      event.stopPropagation();
      selectLibrary(true);
    });
    new ResizeObserver(updateToggle).observe(sidebar, { box: "border-box" });
    history.prepend(toggle);

    const routes = Spicetify.Platform.History;
    let previousPath = routes.location.pathname;
    routes.listen(({ pathname }) => {
      if (pathname === previousPath) return;
      previousPath = pathname;
      if (!sidebar.hidden && /^\/(playlist|artist|album)\/[^/]+/.test(pathname)) {
        sidebar.hidden = true;
        updateToggle();
      }
    });
  });
});

waitForElement([".main-nowPlayingBar-nowPlayingBar"], ([player]) => {
  const key = "glassify:player-mode";
  const modes = ["fixed", "auto", "compact"];
  const zh = document.documentElement.lang.startsWith("zh");
  const labels = zh ? ["固定", "自动隐藏", "收缩"] : ["Fixed", "Auto-hide", "Compact"];
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "glass-player-mode";

  const sidebar = document.querySelector(".Root__right-sidebar");
  let preview;
  function syncColor() {
    const color = preview?.style.getPropertyValue("--lyrics-color-background");
    player.style.setProperty("--preview-color", color || "");
  }
  const colors = new MutationObserver(syncColor);
  function syncPreview() {
    if (preview?.isConnected) return;
    colors.disconnect();
    preview = sidebar.querySelector('[data-testid="lyrics-npv-section"]');
    if (preview) colors.observe(preview, { attributeFilter: ["style"] });
    syncColor();
  }
  const sections = new MutationObserver(syncPreview);

  let nextMode;
  function setMode(mode) {
    const index = modes.indexOf(mode);
    const nextIndex = (index + 1) % modes.length;
    nextMode = modes[nextIndex];
    const next = labels[nextIndex];
    player.dataset.playerMode = mode;
    if (mode === "compact" && sidebar) {
      sections.observe(sidebar, { childList: true, subtree: true });
      syncPreview();
    } else {
      sections.disconnect();
      colors.disconnect();
      preview = null;
    }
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
    if (!target.closest?.(".Root__main-view, .Root__right-sidebar, .Root__nav-bar, .over-cinema-scroll")) return;
    if (!player.hasAttribute("data-glass-scrolling")) player.setAttribute("data-glass-scrolling", "");
    clearTimeout(timer);
    timer = setTimeout(() => player.removeAttribute("data-glass-scrolling"), 180);
  }
  toggle.addEventListener("click", () => {
    setMode(nextMode);
    localStorage.setItem(key, player.dataset.playerMode);
  });
  document.addEventListener("visibilitychange", syncScroll);
  const saved = localStorage.getItem(key);
  setMode(modes.includes(saved) ? saved : localStorage.getItem("glassify:player-auto-hide") === "true" ? "auto" : "fixed");
  player.append(toggle);
});

let version;
let ylx;

(function Dribbblish() {
  // dynamic playback time tooltip
  const progBar = document.querySelector(".playback-bar");
  const root = document.querySelector(".Root");

  if (!Spicetify.Player.origin || !progBar || !root) {
    setTimeout(Dribbblish, 300);
    return;
  }

  version =
    Spicetify.Platform.PlatformData.event_sender_context_information
      .client_version_int;

  if (version < 121200000) {
    document.documentElement.classList.add("legacy");
    legacy();
  } else if (version >= 121200000 && version < 121400000) {
    document.documentElement.classList.add("legacy-gridChange");
    legacy();
  } else if (version >= 121400000) {
    document.documentElement.classList.add("ylx");
    ylx = true;
  }

  watchCanvas();
  const tooltip = document.createElement("div");
  tooltip.className = "prog-tooltip";
  progBar.append(tooltip);

  // Keep each idle update below half a device pixel. Fast tracks stay continuous.
  function updateProgressTiming() {
    const duration = Number(progBar.querySelector('input[type="range"]')?.max);
    const steps = Math.ceil(2000 * progBar.offsetWidth * devicePixelRatio / duration);
    progBar.style.setProperty("--progress-timing", steps > 0 && steps < 30 ? `steps(${Math.max(8, steps)})` : "linear");
  }
  new ResizeObserver(updateProgressTiming).observe(progBar);
  new MutationObserver(updateProgressTiming).observe(progBar, { subtree: true, attributeFilter: ["max"] });

  function updateProgTime() {
    const player = Spicetify.Player;
    tooltip.style.setProperty("--progress", `${player.getProgressPercent() * 100}%`);
    tooltip.textContent =
      player.formatTime(player.getProgress()) + " / " + player.formatTime(player.getDuration());
  }
  function syncTooltip() {
    Spicetify.Player.removeEventListener("onprogress", updateProgTime);
    if (!document.hidden && progBar.matches(":hover")) {
      updateProgTime();
      Spicetify.Player.addEventListener("onprogress", updateProgTime);
    }
  }
  function syncVisibility() {
    progBar.closest(".main-nowPlayingBar-nowPlayingBar").toggleAttribute("data-glass-hidden", document.hidden);
    syncTooltip();
  }
  progBar.addEventListener("pointerenter", syncTooltip);
  progBar.addEventListener("pointerleave", syncTooltip);
  document.addEventListener("visibilitychange", syncVisibility);
  syncVisibility();

  // filepicker for custom folder images
  const filePickerForm = document.createElement("form");
  filePickerForm.setAttribute("aria-hidden", true);
  filePickerForm.innerHTML = '<input type="file" class="hidden-visually" />';
  /** @type {HTMLInputElement} */
  const filePickerInput = filePickerForm.childNodes[0];
  filePickerInput.accept = [
    "image/jpeg",
    "image/apng",
    "image/avif",
    "image/gif",
    "image/png",
    "image/svg+xml",
    "image/webp",
  ].join(",");

  filePickerInput.onchange = () => {
    if (!filePickerInput.files.length) return;

    const file = filePickerInput.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target.result;
      const id = Spicetify.URI.from(filePickerInput.uri).id;
      try {
        localStorage.setItem("dribbblish:folder-image:" + id, result);
      } catch {
        Spicetify.showNotification("File too large");
      }
      DribbblishShared.loadPlaylistImage?.call();
    };
    reader.readAsDataURL(file);
  };

  // context menu items for custom folder images
  new Spicetify.ContextMenu.Item(
    "Remove folder image",
    ([uri]) => {
      const id = Spicetify.URI.from(uri).id;
      localStorage.removeItem("dribbblish:folder-image:" + id);
      DribbblishShared.loadPlaylistImage?.call();
    },
    ([uri]) => Spicetify.URI.isFolder(uri) && !ylx,
    "x"
  ).register();
  new Spicetify.ContextMenu.Item(
    "Choose folder image",
    ([uri]) => {
      filePickerInput.uri = uri;
      filePickerForm.reset();
      filePickerInput.click();
    },
    ([uri]) => Spicetify.URI.isFolder(uri) && !ylx,
    "edit"
  ).register();
})();

// Auto-detect macOS light/dark mode
const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
function updateTheme() {
  if (!Spicetify.Prefs || !Spicetify.updateTheme) return;
  Spicetify.Prefs.theme = mediaQuery.matches ? "Glass" : "Glass-light";
  Spicetify.updateTheme();
}
mediaQuery.addEventListener("change", updateTheme);
updateTheme(); // Initial check

// LEGACY NAVBAR ONLY
function legacy() {
  if (!Spicetify.Platform) {
    setTimeout(legacy, 300);
    return;
  }

  function watchWidth(selector, update) {
    waitForElement([selector], ([resizer]) => {
      const sync = () => update(resizer.value);
      new MutationObserver(sync).observe(resizer, { attributeFilter: ["value"] });
      sync();
    });
  }

  const root = document.documentElement;
  watchWidth(".Root__nav-bar .LayoutResizer__input", width => {
    const collapsed = width < 121;
    root.classList.toggle("left-sidebar-collapsed", collapsed);
    root.style.setProperty("--nav-bar-width", `${collapsed ? 72 : width}px`);
  });
  watchWidth(".Root__right-sidebar .LayoutResizer__input", width => {
    root.classList.toggle("buddyFeed-hide-text", width < (version < 121200000 ? 321 : 281));
  });

  waitForElement([".main-nowPlayingBar-container"], ([bar]) => {
    const sync = () => root.classList.toggle("connected", bar.childElementCount === 2);
    new MutationObserver(sync).observe(bar, { childList: true });
    sync();
  });

  watchLibraryFade(".main-navBar-navBar");

  waitForElement(
    [
      `ul[tabindex="0"]`,
      `ul[tabindex="0"] .GlueDropTarget--playlists.GlueDropTarget--folders`,
    ],
    ([root, firstItem]) => {
      const listElem = firstItem.parentElement;
      root.classList.add("dribs-playlist-list");

      function setPicture(link, src) {
        let img = link.querySelector("img");
        if (!img) {
          img = document.createElement("img");
          img.className = "playlist-picture";
          link.prepend(img);
        }
        img.src = src || "https://cdn.jsdelivr.net/gh/spicetify/spicetify-themes@master/Dribbblish/images/tracklist-row-song-fallback.svg";
      }

      function loadPlaylistImage() {
        for (const item of listElem.children) {
          let link = item.querySelector("a");
          if (!link) continue;

          let [_, app, uid] = link.pathname.split("/");
          let uri;
          if (app === "playlist") {
            uri = `spotify:playlist:${uid}`;
          } else if (app === "folder") {
            setPicture(link, localStorage.getItem("dribbblish:folder-image:" + uid));
            continue;
          }

          Spicetify.CosmosAsync.get(
            `sp://core-playlist/v1/playlist/${uri}/metadata`,
            { policy: { picture: true } }
          ).then(res => setPicture(link, res.metadata.picture));
        }
      }

      DribbblishShared.loadPlaylistImage = loadPlaylistImage;
      loadPlaylistImage();

      new MutationObserver(loadPlaylistImage).observe(listElem, {
        childList: true,
      });
    }
  );
}
