export function initProjectEditor() {
  const editor = document.querySelector("[data-project-editor]");
  if (editor) {
    const tablist = editor.querySelector("[data-project-tabs]");
    const tabs = [...editor.querySelectorAll('[data-project-tabs] [role="tab"]')];
    const filesToggle = editor.querySelector("[data-files-toggle]");
    const terminalToggles = [...editor.querySelectorAll("[data-terminal-toggle]")];
    const searchButton = editor.querySelector("[data-editor-search-open]");
    const searchRoot = editor.querySelector("[data-editor-search]");
    const searchInput = editor.querySelector("[data-editor-search-input]");
    const searchResults = editor.querySelector("[data-editor-search-results]");
    const minimapBound = new WeakSet();
    const fileDataCache = new Map();
    const fileViewCache = new Map();
    const fileRequestIds = new WeakMap();
    const initialViews = new WeakMap();
    const svgNamespace = "http://www.w3.org/2000/svg";
    const fileLoadingLabel = editor.dataset.fileLoading || "";
    const fileBinaryLabel = editor.dataset.fileBinary || "";
    const fileErrorLabel = editor.dataset.fileError || "";
    const highlightURL = editor.dataset.highlightUrl || "";
    let fileRequestCounter = 0;
    let highlighterPromise = null;
    let searchIndex = 0;
    let searchMatches = [];
    let searchOpener = null;

    const getActiveTab = () => tabs.find((tab) => tab.getAttribute("aria-selected") === "true");
    const getActivePanel = () => {
      const tab = getActiveTab();
      return tab ? document.getElementById(tab.getAttribute("aria-controls")) : null;
    };

    const closeFilesDrawer = (restoreFocus = false) => {
      if (editor.dataset.filesOpen !== "true") return;
      editor.dataset.filesOpen = "false";
      filesToggle?.setAttribute("aria-expanded", "false");
      if (restoreFocus) filesToggle?.focus();
    };

    const openFilesDrawer = () => {
      editor.dataset.filesOpen = "true";
      filesToggle?.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() =>
        getActivePanel()?.querySelector(".editor-sidebar [data-files-close]")?.focus(),
      );
    };

    const syncMinimap = (panel) => {
      const code = panel?.querySelector("[data-project-code]");
      const minimap = panel?.querySelector("[data-project-minimap]");
      const viewport = minimap?.querySelector(".pe-minimap-viewport");
      if (!code || !minimap || !viewport || !code.clientHeight || !minimap.clientHeight) return;
      const viewportHeight = Math.min(
        minimap.clientHeight,
        Math.max(24, (code.clientHeight / code.scrollHeight) * minimap.clientHeight),
      );
      const scrollRange = Math.max(1, code.scrollHeight - code.clientHeight);
      const top =
        code.scrollHeight > code.clientHeight
          ? (code.scrollTop / scrollRange) * (minimap.clientHeight - viewportHeight)
          : 0;
      viewport.style.height = `${viewportHeight}px`;
      viewport.style.transform = `translateY(${top}px)`;
    };

    const buildMinimap = (panel) => {
      if (!panel) return;
      const code = panel.querySelector("[data-project-code]");
      const minimap = panel.querySelector("[data-project-minimap]");
      if (!code || !minimap || !minimap.offsetParent) return;
      const lines = [...code.querySelectorAll(".project-code-body .line")];

      minimap.replaceChildren();
      if (lines.length) {
        const step = Math.max(1, Math.ceil(lines.length / 80));
        const sample = lines.filter((_, index) => index % step === 0);
        const widths = sample.map((line) => line.textContent.replace(/\n/g, "").trim().length);
        const maxWidth = Math.max(1, ...widths);
        const bars = document.createElement("div");
        bars.className = "pe-minimap-bars";
        bars.setAttribute("aria-hidden", "true");
        sample.forEach((_, index) => {
          const row = document.createElement("div");
          row.className = "pe-minimap-bar";
          const width = document.createElement("i");
          width.style.width = `${Math.max(6, Math.round((widths[index] / maxWidth) * 100))}%`;
          row.append(width);
          bars.append(row);
        });
        const viewport = document.createElement("div");
        viewport.className = "pe-minimap-viewport";
        viewport.setAttribute("aria-hidden", "true");
        minimap.append(bars, viewport);
      }

      if (!minimapBound.has(panel)) {
        minimapBound.add(panel);
        code.addEventListener("scroll", () => syncMinimap(panel), { passive: true });
        minimap.addEventListener("click", (event) => {
          const rect = minimap.getBoundingClientRect();
          const ratio = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
          code.scrollTop = ratio * (code.scrollHeight - code.clientHeight);
        });
      }
      syncMinimap(panel);
    };

    const escapeHtml = (value) =>
      value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

    const splitHighlightedHtml = (html) => {
      const container = document.createElement("div");
      container.innerHTML = html;
      const lines = [];
      const stack = [];
      let current = "";
      const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.nodeValue.split("\n").forEach((segment, index) => {
            if (index > 0) {
              current += "</span>".repeat(stack.length);
              lines.push(current);
              current = stack
                .map((className) => (className ? `<span class="${className}">` : "<span>"))
                .join("");
            }
            current += escapeHtml(segment);
          });
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        if (node.tagName !== "SPAN") {
          node.childNodes.forEach(walk);
          return;
        }
        const className = node.getAttribute("class");
        stack.push(className);
        current += className ? `<span class="${className}">` : "<span>";
        node.childNodes.forEach(walk);
        current += "</span>";
        stack.pop();
      };
      container.childNodes.forEach(walk);
      lines.push(current);
      return lines;
    };

    const normalizeFileContent = (content) => {
      const normalized = content.replace(/\r\n?/g, "\n");
      return normalized.endsWith("\n") ? normalized.slice(0, -1) : normalized;
    };

    const loadHighlighter = () => {
      if (window.hljs) return Promise.resolve(window.hljs);
      if (!highlightURL) return Promise.reject(new Error("No highlighter URL"));
      if (!highlighterPromise) {
        highlighterPromise = new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = highlightURL;
          script.async = true;
          script.onload = () => {
            if (window.hljs) resolve(window.hljs);
            else reject(new Error("Highlighter failed to attach"));
          };
          script.onerror = () => reject(new Error("Highlighter failed to load"));
          document.head.append(script);
        }).catch((error) => {
          highlighterPromise = null;
          throw error;
        });
      }
      return highlighterPromise;
    };

    const renderCodeContent = (content, language) => {
      const normalized = normalizeFileContent(content);
      let highlighted = "";
      if (window.hljs && normalized.length <= 120000) {
        const languageId = String(language || "plaintext");
        if (window.hljs.getLanguage(languageId)) {
          try {
            highlighted = window.hljs.highlight(normalized, {
              language: languageId,
              ignoreIllegals: true,
            }).value;
          } catch {
            highlighted = "";
          }
        }
      }
      if (!highlighted) highlighted = escapeHtml(normalized);
      const lines = splitHighlightedHtml(highlighted);
      const numbers = Array.from({ length: lines.length }, (_, index) => index + 1).join("\n");
      const code = lines
        .map((line) => `<span class="line"><span class="cl">${line}\n</span></span>`)
        .join("");
      const safeLanguage =
        String(language || "plaintext").replace(/[^a-z0-9_+-]/gi, "") || "plaintext";
      return {
        bodyHtml: `<div class="highlight"><pre tabindex="0" class="chroma"><code class="language-${safeLanguage}">${code}</code></pre></div>`,
        numbers,
      };
    };

    const createStateView = (fileName, path, message) => ({
      header: fileName,
      path,
      numbers: "",
      numbersHidden: true,
      bodyHtml: `<div class="pe-file-state">${escapeHtml(message)}</div>`,
    });

    const setActiveFileNode = (panel, fileNode) => {
      panel.querySelectorAll("[data-file-node][aria-current]").forEach((node) => {
        node.removeAttribute("aria-current");
      });
      if (fileNode) fileNode.setAttribute("aria-current", "true");
    };

    const applyFileView = (panel, view) => {
      const header = panel.querySelector("[data-project-file-header]");
      const numbers = panel.querySelector("[data-project-code-numbers]");
      const body = panel.querySelector("[data-project-code-body]");
      const code = panel.querySelector("[data-project-code]");
      if (!header || !numbers || !body || !code) return;
      header.textContent = view.header;
      header.title = view.path || view.header;
      numbers.textContent = view.numbers;
      numbers.hidden = view.numbersHidden ?? !view.numbers;
      body.innerHTML = view.bodyHtml;
      code.setAttribute("aria-label", view.header);
      code.scrollTop = 0;
      buildMinimap(panel);
      syncMinimap(panel);
    };

    const captureInitialViews = () => {
      tabs.forEach((tab) => {
        const panel = document.getElementById(tab.getAttribute("aria-controls"));
        if (!panel || initialViews.has(panel)) return;
        const header = panel.querySelector("[data-project-file-header]");
        const numbers = panel.querySelector("[data-project-code-numbers]");
        const body = panel.querySelector("[data-project-code-body]");
        if (!header || !numbers || !body) return;
        initialViews.set(panel, {
          header: header.textContent.trim() || "README.md",
          path: "README.md",
          numbers: numbers.textContent,
          numbersHidden: numbers.hidden,
          bodyHtml: body.innerHTML,
          lines: [...body.querySelectorAll(".line")].map((line) =>
            line.textContent.replace(/\n$/, ""),
          ),
        });
      });
    };

    const loadProjectFiles = (panel) => {
      const url = panel.dataset.projectFilesUrl;
      if (!url) return Promise.reject(new Error("No project file data"));
      if (!fileDataCache.has(url)) {
        const request = fetch(url)
          .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
          })
          .catch((error) => {
            fileDataCache.delete(url);
            throw error;
          });
        fileDataCache.set(url, request);
      }
      return fileDataCache.get(url);
    };

    const openProjectFile = async (panel, path, fileNode) => {
      if (!panel || !path) return;
      const button =
        fileNode ||
        [...panel.querySelectorAll("[data-file-node]")].find(
          (node) => node.dataset.filePath === path,
        );
      if (!button) return;
      const requestId = ++fileRequestCounter;
      fileRequestIds.set(panel, requestId);
      setActiveFileNode(panel, button);
      const drawerWasOpen = editor.dataset.filesOpen === "true";
      closeFilesDrawer();
      if (drawerWasOpen) {
        panel.querySelector("[data-project-code]")?.focus({ preventScroll: true });
      }
      const fileName = button.dataset.fileName || path;

      if (path === "README.md") {
        const initial = initialViews.get(panel);
        if (initial) {
          applyFileView(panel, initial);
          return;
        }
      }

      const cacheKey = `${panel.dataset.projectName || ""}\u0000${path}`;
      const cached = fileViewCache.get(cacheKey);
      if (cached) {
        applyFileView(panel, cached);
        return;
      }

      const header = panel.querySelector("[data-project-file-header]");
      const numbers = panel.querySelector("[data-project-code-numbers]");
      const body = panel.querySelector("[data-project-code-body]");
      const code = panel.querySelector("[data-project-code]");
      if (!header || !numbers || !body || !code) return;
      header.textContent = fileName;
      header.title = path;
      numbers.textContent = "";
      numbers.hidden = true;
      body.innerHTML = `<div class="pe-file-state">${escapeHtml(fileLoadingLabel)}</div>`;
      code.setAttribute("aria-label", fileName);
      code.scrollTop = 0;
      buildMinimap(panel);

      try {
        const [data] = await Promise.all([
          loadProjectFiles(panel),
          loadHighlighter().catch(() => null),
        ]);
        if (fileRequestIds.get(panel) !== requestId) return;
        const file = data?.files?.[path];
        if (!file) throw new Error("File data is missing");
        let view;
        if (file.binary) {
          view = createStateView(fileName, path, fileBinaryLabel);
        } else {
          const rendered = renderCodeContent(file.content || "", file.language || "plaintext");
          view = {
            header: fileName,
            path,
            numbers: rendered.numbers,
            numbersHidden: false,
            bodyHtml: rendered.bodyHtml,
          };
        }
        fileViewCache.set(cacheKey, view);
        applyFileView(panel, view);
      } catch {
        if (fileRequestIds.get(panel) !== requestId) return;
        applyFileView(panel, createStateView(fileName, path, fileErrorLabel));
      }
    };

    const activateTab = (tab, focus = false) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) {
        const code = panel.querySelector("[data-project-code]");
        if (code) code.scrollTop = 0;
        buildMinimap(panel);
        syncMinimap(panel);
      }
      closeFilesDrawer();
      if (focus) tab.focus();
    };

    const createIcon = (name, className, stroke = 2) => {
      const icon = document.createElementNS(svgNamespace, "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("fill", "none");
      icon.setAttribute("stroke", "currentColor");
      icon.setAttribute("stroke-width", String(stroke));
      icon.setAttribute("stroke-linecap", "round");
      icon.setAttribute("stroke-linejoin", "round");
      icon.setAttribute("class", className);
      icon.setAttribute("aria-hidden", "true");
      icon.setAttribute("focusable", "false");
      const use = document.createElementNS(svgNamespace, "use");
      use.setAttribute("href", `#i-${name}`);
      icon.append(use);
      return icon;
    };

    const renderFileTrees = () => {
      editor.querySelectorAll("[data-project-tree]").forEach((treeRoot) => {
        const dataNode = treeRoot.parentElement?.querySelector("[data-project-tree-data]");
        if (!dataNode) return;
        let nodes;
        try {
          nodes = JSON.parse(dataNode.textContent || "[]");
        } catch {
          return;
        }
        if (!Array.isArray(nodes)) return;
        const panel = treeRoot.closest("[data-project-panel]");
        const projectName = panel?.dataset.projectName || "";

        const build = (items, depth) => {
          const fragment = document.createDocumentFragment();
          for (const node of items) {
            const item = document.createElement("li");
            if (node.kind === "dir") {
              const details = document.createElement("details");
              details.className = "pe-tree-dir";
              if (node.open) details.open = true;
              const summary = document.createElement("summary");
              summary.className =
                "flex w-full cursor-pointer list-none items-center gap-1.5 py-1 pr-2 text-left font-editor text-[11px] uppercase leading-4 tracking-wide text-white/60 transition-colors hover:bg-white/[0.04] hover:text-white/90";
              summary.style.paddingLeft = `${10 + depth * 14}px`;
              summary.append(
                createIcon(
                  "chevron-right",
                  "pe-tree-chevron size-3 shrink-0 opacity-50 transition-transform duration-200",
                  1.4,
                ),
                createIcon("folder", "size-3.5 shrink-0 opacity-80", 1.2),
              );
              const name = document.createElement("span");
              name.className = "whitespace-nowrap";
              name.textContent = node.name;
              summary.append(name);
              const children = document.createElement("ul");
              children.dataset.disclosurePanel = "";
              children.append(build(node.children || [], depth + 1));
              details.append(summary, children);
              item.append(details);
            } else {
              const button = document.createElement("button");
              button.type = "button";
              if (node.path === "README.md") button.setAttribute("aria-current", "true");
              button.dataset.fileNode = "";
              button.dataset.readme = node.path === "README.md" ? "true" : "false";
              button.dataset.project = projectName;
              button.dataset.fileName = node.name;
              button.dataset.filePath = node.path;
              button.dataset.icon = node.icon || "file";
              button.className =
                "flex w-full cursor-pointer items-center gap-1.5 py-1 pr-2 text-left font-editor text-[11px] uppercase leading-4 tracking-wide text-white/55 transition-colors hover:bg-white/[0.04] hover:text-white/90 aria-[current]:bg-white/[0.06] aria-[current]:text-white";
              button.style.paddingLeft = `${10 + depth * 14}px`;
              const spacer = document.createElement("span");
              spacer.className = "size-3 shrink-0";
              spacer.setAttribute("aria-hidden", "true");
              const name = document.createElement("span");
              name.className = "whitespace-nowrap";
              name.textContent = node.name;
              button.append(
                spacer,
                createIcon(node.icon || "file", "size-3.5 shrink-0 opacity-70", 1.2),
                name,
              );
              item.append(button);
            }
            fragment.append(item);
          }
          return fragment;
        };

        treeRoot.replaceChildren(build(nodes, 0));
      });
    };

    const setTerminalOpen = (open) => {
      editor.dataset.terminalOpen = String(open);
      terminalToggles.forEach((button) => button.setAttribute("aria-pressed", String(open)));
      requestAnimationFrame(() => syncMinimap(getActivePanel()));
    };

    const collectSearchEntries = () =>
      [...editor.querySelectorAll("[data-file-node]")]
        .map((node) => ({
          project: node.dataset.project || "",
          name: node.dataset.fileName || "",
          path: node.dataset.filePath || "",
          icon: node.dataset.icon || "file",
          readme: node.dataset.readme === "true",
        }))
        .sort(
          (a, b) =>
            Number(b.readme) - Number(a.readme) ||
            a.project.localeCompare(b.project) ||
            a.path.localeCompare(b.path),
        );

    renderFileTrees();
    const searchEntries = collectSearchEntries();

    const renderSearch = () => {
      if (!searchRoot || !searchInput || !searchResults) return;
      const query = searchInput.value.trim().toLowerCase();
      searchMatches = searchEntries
        .filter((entry) => !query || `${entry.project}/${entry.path}`.toLowerCase().includes(query))
        .slice(0, 30);
      if (searchMatches.length) searchIndex = Math.min(searchIndex, searchMatches.length - 1);
      else searchIndex = 0;
      searchResults.replaceChildren();
      if (!searchMatches.length) {
        const empty = document.createElement("li");
        empty.className = "pe-search-empty";
        empty.textContent = searchRoot.dataset.emptyLabel || "";
        searchResults.append(empty);
        return;
      }
      searchMatches.forEach((entry, index) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "pe-search-result";
        button.dataset.index = String(index);
        if (index === searchIndex) button.dataset.active = "true";

        const icon = document.createElementNS(svgNamespace, "svg");
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("fill", "none");
        icon.setAttribute("stroke", "currentColor");
        icon.setAttribute("stroke-width", "1.2");
        icon.setAttribute("stroke-linecap", "round");
        icon.setAttribute("stroke-linejoin", "round");
        icon.setAttribute("aria-hidden", "true");
        const use = document.createElementNS(svgNamespace, "use");
        use.setAttribute("href", `#i-${entry.icon}`);
        icon.append(use);

        const name = document.createElement("span");
        name.className = "pe-search-result-name";
        name.textContent = entry.name;
        const path = document.createElement("span");
        path.className = "pe-search-result-path";
        path.textContent = `${entry.project}/${entry.path}`;
        button.append(icon, name, path);
        item.append(button);
        searchResults.append(item);
      });
      searchResults
        .querySelector('[data-active="true"]')
        ?.scrollIntoView({ block: "nearest" });
    };

    const closeSearch = (restoreFocus = true) => {
      if (!searchRoot || searchRoot.hidden) return;
      searchRoot.hidden = true;
      searchButton?.setAttribute("aria-expanded", "false");
      searchResults.replaceChildren();
      if (restoreFocus) searchOpener?.focus();
      searchOpener = null;
    };

    const openSearch = (opener = searchButton) => {
      if (!searchRoot || !searchInput) return;
      searchOpener = opener;
      closeFilesDrawer();
      searchRoot.hidden = false;
      searchButton?.setAttribute("aria-expanded", "true");
      searchInput.value = "";
      searchIndex = 0;
      renderSearch();
      searchInput.focus();
    };

    const chooseSearchResult = (entry) => {
      if (!entry) return;
      const tab = tabs.find((item) => item.dataset.projectName === entry.project);
      if (!tab) return;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      activateTab(tab, true);
      closeSearch(false);
      if (panel) void openProjectFile(panel, entry.path);
    };

    editor.addEventListener("click", (event) => {
      if (event.target.closest("[data-files-toggle]")) {
        if (editor.dataset.filesOpen === "true") closeFilesDrawer(true);
        else openFilesDrawer();
        return;
      }
      if (event.target.closest("[data-files-close]")) {
        closeFilesDrawer(true);
        return;
      }
      if (event.target.closest("[data-terminal-toggle]")) {
        setTerminalOpen(editor.dataset.terminalOpen !== "true");
        return;
      }
      if (event.target.closest("[data-editor-search-open]")) {
        openSearch(event.target.closest("[data-editor-search-open]"));
        return;
      }
      const fileNode = event.target.closest("[data-file-node]");
      if (fileNode) {
        const panel = fileNode.closest("[data-project-panel]");
        if (panel) void openProjectFile(panel, fileNode.dataset.filePath, fileNode);
        return;
      }
    });

    if (tablist) {
      tablist.addEventListener("click", (event) => {
        const tab = event.target.closest('[role="tab"]');
        if (!tab || !tablist.contains(tab)) return;
        activateTab(tab);
      });
      tablist.addEventListener("keydown", (event) => {
        const current = tabs.indexOf(document.activeElement);
        if (current < 0) return;
        let next;
        if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        activateTab(tabs[next], true);
      });
    }

    if (searchRoot && searchInput && searchResults) {
      searchInput.addEventListener("input", () => {
        searchIndex = 0;
        renderSearch();
      });
      searchInput.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          if (!searchMatches.length) return;
          event.preventDefault();
          const direction = event.key === "ArrowDown" ? 1 : -1;
          searchIndex = (searchIndex + direction + searchMatches.length) % searchMatches.length;
          renderSearch();
        } else if (event.key === "Enter") {
          event.preventDefault();
          chooseSearchResult(searchMatches[searchIndex]);
        }
      });
      searchResults.addEventListener("click", (event) => {
        const button = event.target.closest(".pe-search-result");
        if (!button) return;
        chooseSearchResult(searchMatches[Number(button.dataset.index)]);
      });
      searchRoot.addEventListener("click", (event) => {
        if (event.target === searchRoot) closeSearch();
      });
      searchRoot.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeSearch();
          return;
        }
        if (event.key !== "Tab") return;
        const focusable = [...searchRoot.querySelectorAll("input, button")].filter(
          (element) => element.offsetParent !== null,
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
    }

    editor.querySelectorAll("[data-terminal-form]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector("[data-terminal-input]");
        const command = input?.value.trim() || "";
        if (!command) return;
        const panel = form.closest("[data-project-panel]");
        const terminalPath = panel?.dataset.terminalPath || "~";
        const output = panel?.querySelector("[data-terminal-output]");
        const scroller = panel?.querySelector(".project-terminal-scroll");
        if (!input || !panel || !output) return;
        input.value = "";
        if (/^clear$/i.test(command)) {
          output.replaceChildren();
          return;
        }

        const promptLine = document.createElement("div");
        promptLine.className = "pe-term-line";
        const prompt = document.createElement("span");
        prompt.className = "pe-term-prompt";
        prompt.textContent = `${terminalPath} > `;
        promptLine.append(prompt, document.createTextNode(command));
        output.append(promptLine);

        const write = (text) => {
          const line = document.createElement("div");
          line.className = "pe-term-line";
          line.textContent = text;
          output.append(line);
        };
        const [name] = command.split(/\s+/);
        const verb = name.toLowerCase();

        if (verb === "help") {
          write("commands: ls, cat README.md, pwd, clear");
        } else if (verb === "ls") {
          const tree = panel.querySelector("[data-project-tree]");
          const names = tree
            ? [...tree.children]
                .map((item) =>
                  item
                    .querySelector(":scope > button, :scope > a, :scope > details > summary")
                    ?.textContent.trim(),
                )
                .filter(Boolean)
            : [];
          write(names.join("  "));
        } else if (/^cat\s+readme(\.md)?$/i.test(command)) {
          const lines = (initialViews.get(panel)?.lines || []).slice(0, 8);
          write(`${lines.join("\n")}\n…`);
        } else if (verb === "pwd") {
          write(terminalPath);
        } else {
          write(`command not found: ${command}`);
        }
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      });
    });

    editor.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        editor.dataset.filesOpen === "true" &&
        !searchRoot?.contains(document.activeElement)
      ) {
        closeFilesDrawer(true);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      const key = event.key.toLowerCase();
      if (key === "j") {
        event.preventDefault();
        setTerminalOpen(editor.dataset.terminalOpen !== "true");
      } else if (key === "k") {
        event.preventDefault();
        if (searchRoot?.hidden) openSearch(searchButton);
        else searchInput?.focus();
      }
    });

    window.addEventListener("resize", () => {
      requestAnimationFrame(() => buildMinimap(getActivePanel()));
    });

    if (window.matchMedia("(max-width: 1023px)").matches) setTerminalOpen(false);
    captureInitialViews();
    buildMinimap(getActivePanel());
    syncMinimap(getActivePanel());
  }
}
