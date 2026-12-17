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

// Spicetify.Platform.ConnectAPI.state.connectionStatus;

// add fade effect on playlist/folder list
waitForElement(
  [".main-navBar-mainNav .os-viewport.os-viewport-native-scrollbars-invisible"],
  ([scrollNode]) => {
    scrollNode.setAttribute("fade", "bottom");
    scrollNode.addEventListener("scroll", () => {
      if (scrollNode.scrollTop == 0) {
        scrollNode.setAttribute("fade", "bottom");
      } else if (
        scrollNode.scrollHeight -
          scrollNode.clientHeight -
          scrollNode.scrollTop ==
        0
      ) {
        scrollNode.setAttribute("fade", "top");
      } else {
        scrollNode.setAttribute("fade", "full");
      }
    });
  }
);

waitForElement([".Root__nav-bar, #Desktop_LeftSidebar_Id"], ([sidebar]) => {
  const shell = sidebar.closest(".Root__top-container");
  let width;
  const observer = new ResizeObserver(([entry]) => {
    const next = Math.round(entry.borderBoxSize[0].inlineSize);
    if (width === next) return;
    width = next;
    shell.toggleAttribute("data-library-open", width >= 121);
    shell.style.setProperty("--library-width", `${width}px`);
  });
  observer.observe(sidebar, { box: "border-box" });
  waitForElement([".main-globalNav-historyButtons"], ([history]) => {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "glass-library-toggle";
    if (sidebar.id) toggle.setAttribute("aria-controls", sidebar.id);
    toggle.innerHTML = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>
    </svg>`;
    function updateToggle() {
      const visible = !sidebar.hidden;
      toggle.setAttribute("aria-expanded", String(visible));
      toggle.title = document.documentElement.lang.startsWith("zh")
        ? (visible ? "隐藏左侧栏" : "显示左侧栏")
        : (visible ? "Hide left sidebar" : "Show left sidebar");
      toggle.setAttribute("aria-label", toggle.title);
    }
    toggle.addEventListener("click", () => {
      sidebar.hidden = !sidebar.hidden;
      updateToggle();
    });
    updateToggle();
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

waitForElement([".main-nowPlayingBar-left"], ([left]) => {
  const player = left.closest(".main-nowPlayingBar-nowPlayingBar");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "glass-auto-hide";
  toggle.title = document.documentElement.lang.startsWith("zh")
    ? "自动隐藏播放栏" : "Auto-hide player";
  toggle.setAttribute("aria-label", toggle.title);
  toggle.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="16" width="20" height="5" rx="2.5"/><path d="M7 6l5 5 5-5"/>
  </svg>`;
  const key = "glassify:player-auto-hide";
  function setAutoHide(enabled) {
    toggle.setAttribute("aria-pressed", String(enabled));
    player.toggleAttribute("data-auto-hide", enabled);
    syncScroll();
  }
  function syncScroll() {
    if (!document.hidden && player.hasAttribute("data-auto-hide")) {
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
    const enabled = !player.hasAttribute("data-auto-hide");
    setAutoHide(enabled);
    localStorage.setItem(key, String(enabled));
  });
  document.addEventListener("visibilitychange", syncScroll);
  setAutoHide(localStorage.getItem(key) === "true");
  left.append(toggle);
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
  if (mediaQuery.matches) {
    Spicetify.Prefs.theme = "Glass";
  } else {
    Spicetify.Prefs.theme = "Glass-light";
  }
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

  // allow resizing of the navbar
  waitForElement([".Root__nav-bar .LayoutResizer__input"], ([resizer]) => {
    const observer = new MutationObserver(updateVariable);
    observer.observe(resizer, { attributes: true, attributeFilter: ["value"] });
    function updateVariable() {
      let value = resizer.value;
      if (value < 121) {
        value = 72;
        document.documentElement.classList.add("left-sidebar-collapsed");
      } else {
        document.documentElement.classList.remove("left-sidebar-collapsed");
      }
      document.documentElement.style.setProperty(
        "--nav-bar-width",
        value + "px"
      );
    }
    updateVariable();
  });

  // allow resizing of the buddy feed
  waitForElement(
    [".Root__right-sidebar .LayoutResizer__input"],
    ([resizer]) => {
      const observer = new MutationObserver(updateVariable);
      observer.observe(resizer, {
        attributes: true,
        attributeFilter: ["value"],
      });
      function updateVariable() {
        let value = resizer.value;
        let min_value = version < 121200000 ? 321 : 281;
        if (value < min_value) {
          value = 72;
          document.documentElement.classList.add("buddyFeed-hide-text");
        } else {
          document.documentElement.classList.remove("buddyFeed-hide-text");
        }
      }
      updateVariable();
    }
  );

  waitForElement([".main-nowPlayingBar-container"], ([nowPlayingBar]) => {
    const observer = new MutationObserver(updateVariable);
    observer.observe(nowPlayingBar, { childList: true });
    function updateVariable() {
      if (nowPlayingBar.childElementCount === 2) {
        document.documentElement.classList.add("connected");
      } else {
        document.documentElement.classList.remove("connected");
      }
    }
    updateVariable();
  });

  // add fade effect on playlist/folder list
  waitForElement(
    [
      ".main-navBar-navBar .os-viewport.os-viewport-native-scrollbars-invisible",
    ],
    ([scrollNode]) => {
      scrollNode.setAttribute("fade", "bottom");
      scrollNode.addEventListener("scroll", () => {
        if (scrollNode.scrollTop == 0) {
          scrollNode.setAttribute("fade", "bottom");
        } else if (
          scrollNode.scrollHeight -
            scrollNode.clientHeight -
            scrollNode.scrollTop ==
          0
        ) {
          scrollNode.setAttribute("fade", "top");
        } else {
          scrollNode.setAttribute("fade", "full");
        }
      });
    }
  );

  waitForElement(
    [
      `ul[tabindex="0"]`,
      `ul[tabindex="0"] .GlueDropTarget--playlists.GlueDropTarget--folders`,
    ],
    ([root, firstItem]) => {
      const listElem = firstItem.parentElement;
      root.classList.add("dribs-playlist-list");

      /** Replace Playlist name with their pictures */
      function loadPlaylistImage() {
        for (const item of listElem.children) {
          let link = item.querySelector("a");
          if (!link) continue;

          let [_, app, uid] = link.pathname.split("/");
          let uri;
          if (app === "playlist") {
            uri = `spotify:playlist:${uid}`;
          } else if (app === "folder") {
            const base64 = localStorage.getItem(
              "dribbblish:folder-image:" + uid
            );
            let img = link.querySelector("img");
            if (!img) {
              img = document.createElement("img");
              img.classList.add("playlist-picture");
              link.prepend(img);
            }
            img.src =
              base64 ||
              "https://cdn.jsdelivr.net/gh/spicetify/spicetify-themes@master/Dribbblish/images/tracklist-row-song-fallback.svg";
            continue;
          }

          Spicetify.CosmosAsync.get(
            `sp://core-playlist/v1/playlist/${uri}/metadata`,
            { policy: { picture: true } }
          ).then((res) => {
            const meta = res.metadata;
            let img = link.querySelector("img");
            if (!img) {
              img = document.createElement("img");
              img.classList.add("playlist-picture");
              link.prepend(img);
            }
            img.src =
              meta.picture ||
              "https://cdn.jsdelivr.net/gh/spicetify/spicetify-themes@master/Dribbblish/images/tracklist-row-song-fallback.svg";
          });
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
