(function (global) {
  function createBindingScope(root) {
    const cleanups = [];
    let cleaned = false;

    function ownsTarget(target) {
      if (!target || target === global.document || target === global.window) return false;
      if (target === root) return true;
      if (target instanceof Element) {
        if (root === global.document) return global.document.contains(target);
        return typeof root?.contains === "function" && root.contains(target);
      }
      return false;
    }

    function onTarget(target, type, handler, options) {
      if (!target) return;
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    }

    function capture(bind) {
      const originalAddEventListener = global.EventTarget.prototype.addEventListener;
      global.EventTarget.prototype.addEventListener = function addBoundEventListener(type, handler, options) {
        originalAddEventListener.call(this, type, handler, options);
        if (ownsTarget(this)) cleanups.push(() => this.removeEventListener(type, handler, options));
      };
      try {
        return bind();
      } finally {
        global.EventTarget.prototype.addEventListener = originalAddEventListener;
      }
    }

    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      cleanups.splice(0).forEach((remove) => remove());
    }

    return { capture, cleanup, onTarget };
  }

  global.HtmlEditorUiBindings = { createBindingScope };
})(globalThis);
