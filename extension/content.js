(() => {
  // The toolbar action can inject this script more than once.
  if (globalThis.radixLensActive) return;
  globalThis.radixLensActive = true;

  const host = document.createElement("radix-lens");
  const root = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host {
      all: initial;
      position: fixed; z-index: 2147483647; direction: ltr;
      color: #eef5ff; font: 14px/1.4 ui-monospace, "SFMono-Regular", Consolas, monospace;
    }
    * { box-sizing: border-box; }
    section {
      width: min(306px, calc(100vw - 16px));
      border: 1px solid #41526c; border-radius: 14px; background: #132138;
      box-shadow: 0 12px 32px #08132440, 0 2px 8px #08132422;
      padding: 12px 16px 15px;
    }
    header, .values, .groups, .field, nav { display: flex; align-items: center; }
    header { gap: 8px; }
    .label { color: #b4c6dd; font: 650 11px/1.5 system-ui, sans-serif; letter-spacing: .12em; }
    .width { font-size: 11px; color: #b4c6dd; }
    button {
      color: #c9d7e8; font: inherit; background: transparent;
      padding: 0; border: 0; border-radius: 5px; cursor: pointer;
    }
    button:hover { background: #32465f; color: white; }
    button:focus-visible { outline: 2px solid #75e5ce; }
    .close { margin-left: auto; width: 24px; height: 24px; font-size: 19px; line-height: 1; }
    .groups { gap: 5px; margin: 6px 0 10px; }
    .field { background: #21334d; border-radius: 7px; padding: 5px 0; }
    .bit { flex: 1; text-align: center; font-size: 22px; font-weight: 600; }
    .bit small { display: block; color: #acbfd8; font-size: 11px; font-weight: normal; }
    .one { color: #75e5ce; }
    nav { gap: 4px; }
    nav button { flex: 1; padding: 4px; font-size: 12px; }
    nav button[aria-pressed=true] { color: #75e5ce; background: #1a444d; }
    .wide { margin: 6px 0; color: #75e5ce; word-spacing: .2em; line-height: 1.7; }
    .values { margin-top: 11px; padding-top: 10px; border-top: 1px solid #34465e; gap: 8px; }
    .values > div { flex: 1; }
    .values strong { display: block; margin-top: 2px; font-size: 17px; overflow-wrap: anywhere; }
    .wide + .values { display: grid; }
    .wide + .values strong { font-size: 15px; }
  `);
  root.adoptedStyleSheets = [sheet];

  function add(parent, tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    parent.append(element);
    return element;
  }

  const panel = add(root, "section");
  panel.setAttribute("aria-label", "Radix Lens");
  const layouts = [[4, 4], [2, 3, 3], [2, 2, 4]];
  let layout = layouts[0];

  function drawByte(container, binary) {
    container.replaceChildren();
    let i = 0;
    for (const width of layout) {
      const group = add(container, "div", "field");
      group.style.flex = width;
      for (let j = 0; j < width; j++, i++) {
        const bit = add(group, "span", binary[i] === "1" ? "bit one" : "bit");
        add(bit, "small", "", String(7 - i));
        bit.append(binary[i]);
      }
    }
  }

  function render({ bin, dec, hex }) {
    panel.replaceChildren();
    const header = add(panel, "header");
    add(header, "span", "label", "BIN");
    add(header, "span", "width", bin.length + " bit");
    const close = add(header, "button", "close", "×");
    close.setAttribute("aria-label", "Close");
    close.addEventListener("click", hide);

    if (bin.length === 8) {
      const groups = add(panel, "div", "groups");
      const nav = add(panel, "nav");
      nav.setAttribute("aria-label", "Bit grouping");
      function updateGroups() {
        drawByte(groups, bin);
        layouts.forEach((option, i) => {
          nav.children[i].setAttribute("aria-pressed", String(layout === option));
        });
      }
      for (const option of layouts) {
        const button = add(nav, "button", "", option.join("+"));
        button.addEventListener("click", () => {
          layout = option;
          updateGroups();
        });
      }
      updateGroups();
    } else {
      const wide = add(panel, "div", "wide");
      for (const row of bin.match(/.{1,16}/g)) {
        add(wide, "div", "", row.match(/.{4}/g).join(" "));
      }
    }

    const values = add(panel, "div", "values");
    for (const [label, value] of [["DEC", dec], ["HEX", hex]]) {
      const column = add(values, "div");
      add(column, "span", "label", label);
      add(column, "strong", "", value);
    }
  }

  let anchor;

  function position() {
    if (!anchor) return;
    const rect = anchor();
    if (rect.bottom < 0 || rect.top >= innerHeight || rect.right < 0 || rect.left >= innerWidth) {
      hide();
      return;
    }
    const { width, height } = host.getBoundingClientRect();
    const margin = 8;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const x = (rect.left + rect.right - width) / 2;
    const below = rect.bottom + margin;
    const y = below + height + margin <= viewportHeight ? below : rect.top - height - margin;
    host.style.left = Math.max(margin, Math.min(x, viewportWidth - width - margin)) + "px";
    host.style.top = Math.max(margin, y) + "px";
  }

  function show(number, getRect) {
    render(number);
    document.documentElement.append(host);
    anchor = getRect;
    position();
  }

  let frame;
  let dragging = false;
  let pointer;

  function hide() {
    cancelAnimationFrame(frame);
    anchor = null;
    host.remove();
  }

  function inspectSelection() {
    const active = document.activeElement;
    if (active === host) return;
    hide();
    if (active?.isContentEditable || active instanceof HTMLInputElement) return;

    // GitHub's file viewer overlays the highlighted lines with a transparent
    // textarea. Its text selection has no DOM range rectangle.
    if (active instanceof HTMLTextAreaElement) {
      if (!active.readOnly && active.getAttribute("aria-readonly") !== "true") return;
      if (pointer?.target !== active || active.selectionStart === active.selectionEnd) return;
      const text = active.value.slice(active.selectionStart, active.selectionEnd);
      const number = radixLensParse(text);
      if (!number) return;
      const offset = pointer;
      show(number, () => {
        const rect = active.getBoundingClientRect();
        const x = rect.left + offset.x - active.scrollLeft;
        const y = rect.top + offset.y - active.scrollTop;
        return new DOMRect(x, y - 10, 0, 20);
      });
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;
    const number = radixLensParse(selection.toString());
    if (!number) return;
    const range = selection.getRangeAt(0);
    if (range.getBoundingClientRect().width) show(number, () => range.getBoundingClientRect());
  }

  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(inspectSelection);
  }

  // Keep the selected code highlighted when changing the grouping.
  root.addEventListener("mousedown", event => event.preventDefault());
  document.addEventListener("pointerdown", event => {
    if (event.target === host) return;
    dragging = true;
    hide();
  }, true);
  document.addEventListener("pointerup", event => {
    dragging = false;
    if (event.target === host) return;
    const target = event.target;
    if (target instanceof HTMLTextAreaElement) {
      const rect = target.getBoundingClientRect();
      pointer = {
        target,
        x: event.clientX - rect.left + target.scrollLeft,
        y: event.clientY - rect.top + target.scrollTop,
      };
    } else {
      pointer = null;
    }
    schedule();
  }, true);
  document.addEventListener("pointercancel", () => { dragging = false; }, true);
  document.addEventListener("selectionchange", () => {
    if (!dragging) schedule();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") hide();
  }, true);
  window.addEventListener("blur", () => {
    dragging = false;
    hide();
  });
  window.addEventListener("scroll", position, true);
  window.addEventListener("resize", hide);
  schedule();
})();
