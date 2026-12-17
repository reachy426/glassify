function waitForElement(els, func, timeout = 100) {
  const queries = els.map((el) => document.querySelector(el));
  if (queries.every((a) => a)) {
    func(queries);
  } else if (timeout > 0) {
    setTimeout(waitForElement, 300, els, func, --timeout);
  }
}

let DribbblishShared = {};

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
  const observer = new ResizeObserver(([entry]) => {
    const width = Math.round(entry.borderBoxSize[0].inlineSize);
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

  const tooltip = document.createElement("div");
  tooltip.className = "prog-tooltip";
  progBar.append(tooltip);

  function updateProgTime({ data: e }) {
    const maxWidth = progBar.offsetWidth;
    const curWidth = Spicetify.Player.getProgressPercent() * maxWidth;
    const ttWidth = tooltip.offsetWidth / 2;
    if (curWidth < ttWidth + 12) {
      tooltip.style.left = "12px";
    } else if (curWidth > maxWidth - ttWidth - 12) {
      tooltip.style.left = String(maxWidth - ttWidth * 2 - 12) + "px";
    } else {
      tooltip.style.left = String(curWidth - ttWidth) + "px";
    }
    tooltip.innerText =
      Spicetify.Player.formatTime(e) +
      " / " +
      Spicetify.Player.formatTime(Spicetify.Player.getDuration());
  }
  Spicetify.Player.addEventListener("onprogress", updateProgTime);
  updateProgTime({ data: Spicetify.Player.getProgress() });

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
