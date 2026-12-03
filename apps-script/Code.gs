const TRANSLATION_CALLBACK_PATTERN = /^songnoteTranslationCallback_[a-zA-Z0-9_]+$/;
const MAX_TRANSLATION_LENGTH = 1200;

function doGet(event) {
  const parameters = event && event.parameter ? event.parameter : {};
  const callback = parameters.callback || "";
  if (!TRANSLATION_CALLBACK_PATTERN.test(callback)) {
    return ContentService.createTextOutput("Invalid callback")
      .setMimeType(ContentService.MimeType.TEXT);
  }

  const text = typeof parameters.text === "string" ? parameters.text.trim() : "";
  if (!text) {
    return jsonp(callback, { ok: false, error: "翻訳する文章を指定してください。" });
  }
  if (text.length > MAX_TRANSLATION_LENGTH || text.split(/\r?\n/).length > 6) {
    return jsonp(callback, { ok: false, error: "翻訳できる範囲は最大6行・1,200文字です。" });
  }

  try {
    const translation = LanguageApp.translate(text, "", "ja");
    return jsonp(callback, { ok: true, translation: translation });
  } catch (error) {
    console.error(error);
    return jsonp(callback, {
      ok: false,
      error: "翻訳サービスでエラーが発生しました。利用上限またはGoogle Apps Scriptの実行履歴を確認してください。"
    });
  }
}

function authorizeTranslationService() {
  LanguageApp.translate("Hello", "en", "ja");
}

function jsonp(callback, result) {
  return ContentService.createTextOutput(callback + "(" + JSON.stringify(result) + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
