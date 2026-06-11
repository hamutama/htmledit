(function (global) {
  function selectedTextCharacterCount(text) {
    return Array.from(String(text || "").replace(/\s+/g, "")).length;
  }

  function selectedTextWordCount(text) {
    const value = String(text || "");
    const latinWords = value.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length || 0;
    const cjkWords = value.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu)?.length || 0;
    return latinWords + cjkWords;
  }

  function selectionHasTextRange(selection) {
    return Boolean(selection && selection.rangeCount > 0 && !selection.isCollapsed && selection.toString().trim().length > 0);
  }

  function createSelectionHelpers({ state, t }) {
    function hasTextRange(selection) {
      return selectionHasTextRange(selection);
    }

    function intersectsNode(node) {
      const selection = state.frameDoc?.getSelection();
      if (!selection || selection.isCollapsed || !selection.rangeCount) return false;
      for (let index = 0; index < selection.rangeCount; index += 1) {
        if (selection.getRangeAt(index).intersectsNode(node)) return true;
      }
      return false;
    }

    function textSelectionStatsLabel() {
      const text = state.frameDoc?.getSelection()?.toString() || "";
      const chars = selectedTextCharacterCount(text);
      if (!chars) return t("textSelected");
      return t("selectedTextStats", selectedTextWordCount(text), chars);
    }

    return {
      hasTextRange,
      intersectsNode,
      selectedTextCharacterCount,
      selectedTextWordCount,
      textSelectionStatsLabel
    };
  }

  global.HtmlEditorSelection = {
    createSelectionHelpers,
    selectionHasTextRange,
    selectedTextCharacterCount,
    selectedTextWordCount
  };
})(globalThis);
