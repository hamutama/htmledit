(function (global) {
  function createHistoryStore({ state, maxEntries = 50 }) {
    function push(html) {
      if (!state.frameDoc || !html) return false;
      if (state.history[state.history.length - 1] === html) return false;
      state.history.push(html);
      if (state.history.length > maxEntries) state.history.shift();
      state.future = [];
      return true;
    }

    function takeUndoSnapshot(currentHtml) {
      const html = state.history.pop();
      if (!html) return null;
      state.future.push(currentHtml);
      return html;
    }

    function takeRedoSnapshot(currentHtml) {
      const html = state.future.pop();
      if (!html) return null;
      state.history.push(currentHtml);
      return html;
    }

    function canUndo() {
      return state.history.length > 0;
    }

    function canRedo() {
      return state.future.length > 0;
    }

    return {
      canRedo,
      canUndo,
      push,
      takeRedoSnapshot,
      takeUndoSnapshot
    };
  }

  global.HtmlEditorHistory = { createHistoryStore };
})(globalThis);
