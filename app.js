const demoTracks = {
  "bon jovi": ["Livin' on a Prayer", "It's My Life", "Always", "You Give Love a Bad Name"],
  "billy joel": ["Piano Man", "Uptown Girl", "Vienna", "Just the Way You Are"],
  "heart": ["Alone", "Barracuda", "Crazy on You", "What About Love"]
};

const databaseName = "songnote";
const databaseVersion = 2;
const legacyStorageKey = "songnote.customTracks.v1";
const artistStoreName = "artists";
const songStoreName = "songs";
const legacyTrackStoreName = "customTracks";
const artistForm = document.querySelector("#artist-form");
const artistInput = document.querySelector("#artist-input");
const artistSearchResults = document.querySelector("#artist-search-results");
const artistSearchStatus = document.querySelector("#artist-search-status");
const savedArtistSearchSection = document.querySelector("#saved-artist-search-section");
const savedArtistSearchResults = document.querySelector("#saved-artist-search-results");
const apiArtistSearchSection = document.querySelector("#api-artist-search-section");
const apiArtistSearchResults = document.querySelector("#api-artist-search-results");
const artistRegistrationConfirmation = document.querySelector("#artist-registration-confirmation");
const artistRegistrationSelection = document.querySelector("#artist-registration-selection");
const registerArtistButton = document.querySelector("#register-artist-button");
const artistList = document.querySelector("#artist-list");
const homeArtistList = document.querySelector("#home-artist-list");
const artistListStatus = document.querySelector("#artist-list-status");
const homeArtistStatus = document.querySelector("#home-artist-status");
const trackInput = document.querySelector("#track-input");
const trackList = document.querySelector("#track-list");
const addTrackForm = document.querySelector("#add-track-form");
const artistInfoPanel = document.querySelector("#artist-info-panel");
const setlistStatus = document.querySelector("#setlist-status");
const setlistTab = document.querySelector("#setlist-tab");
const popularSongsTab = document.querySelector("#popular-songs-tab");
const setlistPanel = document.querySelector("#setlist-panel");
const popularSongsPanel = document.querySelector("#popular-songs-panel");
const setlistRankingList = document.querySelector("#setlist-ranking-list");
const setlistCopyStatus = document.querySelector("#setlist-copy-status");
const popularSongsList = document.querySelector("#popular-songs-list");
const popularSongsStatus = document.querySelector("#popular-songs-status");
const popularSongsCopyStatus = document.querySelector("#popular-songs-copy-status");
const trackClipboardStatus = document.querySelector("#track-clipboard-status");
const trackPasteButton = document.querySelector("#paste-track-button");
const lyricsPasteButton = document.querySelector("#paste-lyrics-button");
const translationPasteButton = document.querySelector("#paste-translation-button");
const songNotesForm = document.querySelector("#song-notes-form");
const lyricsInput = document.querySelector("#lyrics-input");
const translationInput = document.querySelector("#translation-input");
const lyricsDisplay = document.querySelector("#lyrics-display");
const translationDisplay = document.querySelector("#translation-display");
const lyricsTab = document.querySelector("#lyrics-tab");
const translationTab = document.querySelector("#translation-tab");
const lyricsPanel = document.querySelector("#lyrics-panel");
const translationPanel = document.querySelector("#translation-panel");
const lookupWordButton = document.querySelector("#lookup-word-button");
const translateSelectionButton = document.querySelector("#translate-selection-button");
const translationEndpointInput = document.querySelector("#translation-endpoint-input");
const saveTranslationEndpointButton = document.querySelector("#save-translation-endpoint-button");
const translationSettingsStatus = document.querySelector("#translation-settings-status");
const dictionaryResults = document.querySelector("#dictionary-results");
const dictionaryTitle = document.querySelector("#dictionary-title");
const dictionaryContent = document.querySelector("#dictionary-content");
const appendTranslationButton = document.querySelector("#append-translation-button");
const notesStatus = document.querySelector("#notes-status");
const storageStatus = document.querySelector("#storage-status");
const offlineLabel = document.querySelector("#offline-label");
const offlineStatusText = document.querySelector("#offline-status-text");
const resultsTitle = document.querySelector("#results-title");
const resultsCaption = document.querySelector("#results-caption");
const trackCount = document.querySelector("#track-count");
const selectionPanel = document.querySelector("#selection-panel");
const selectedTitle = document.querySelector("#selected-title");
const selectedArtist = document.querySelector("#selected-artist");
const renameDialog = document.querySelector("#rename-dialog");
const renameForm = document.querySelector("#rename-form");
const renameDialogTitle = document.querySelector("#rename-dialog-title");
const renameLabel = document.querySelector("#rename-label");
const renameInput = document.querySelector("#rename-input");
const renameStatus = document.querySelector("#rename-status");
const cancelRenameButton = document.querySelector("#cancel-rename-button");
const translationEndpointStorageKey = "songnote.translationEndpoint.v1";
const translationCallbackPrefix = "songnoteTranslationCallback_";
const artistApiEndpoint = "https://dawn-breeze-4d17.takuya-yoitsu.workers.dev/";
let activeArtist = "";
let selectedSong = null;
let selectedButton = null;
let savingTrack = false;
let savingNotes = false;
let savingRename = false;
let lookupRequestId = 0;
let translationCallbackSequence = 0;
let artistSearchRequestId = 0;
let pendingArtist = null;
let setlistRequestId = 0;
let renameTarget = null;
let pendingServiceWorkerReload = false;
let refreshingForServiceWorkerUpdate = false;
let artists = [];
let songs = [];
let databasePromise;
const storageReady = initializeStorage();

const iconPaths = {
  edit: ["M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4z", "m14.5 6.5 3 3"],
  copy: ["M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3", "M5 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"],
  paste: ["M9 4h6a2 2 0 0 1 2 2v1H7V6a2 2 0 0 1 2-2z", "M7 6H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2"],
  star: ["M12 3.5l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9z"],
  save: ["M5 3h12l4 4v14H3V3h2z", "M7 3v6h10V3", "M7 21v-8h10v8"],
  add: ["M12 5v14", "M5 12h14"],
  search: ["M10.8 18a7.2 7.2 0 1 0 0-14.4 7.2 7.2 0 0 0 0 14.4z", "m16 16 5 5"],
  translate: ["M4 5h12", "M10 3v2", "M7 5c0 5-2 8-5 10", "M5 9c2 2 4 3 6 4", "m14 20 4-10 4 10", "M15.5 17h5"],
  append: ["M12 4v16", "m6 14 6 6 6-6"],
  cancel: ["m6 6 12 12", "M18 6 6 18"],
  confirm: ["m5 12 4 4L19 6"],
  trash: ["M3 6h18", "M8 6V4h8v2", "M5 6l1 14h12l1-14", "M10 10v6", "M14 10v6"]
};

function setButtonIcon(button, iconName, ariaLabel) {
  button.replaceChildren();
  button.setAttribute("aria-label", ariaLabel);
  button.title = ariaLabel;
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  icon.classList.add("action-icon");
  iconPaths[iconName].forEach((pathData) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    icon.append(path);
  });
  button.append(icon);
}

function createIconButton(iconName, className, ariaLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  setButtonIcon(button, iconName, ariaLabel);
  return button;
}

setButtonIcon(trackPasteButton, "paste", "曲名を貼り付け");
setButtonIcon(lyricsPasteButton, "paste", "歌詞を貼り付け");
setButtonIcon(translationPasteButton, "paste", "和訳を貼り付け");
setButtonIcon(document.querySelector("#artist-form button[type='submit']"), "search", "アーティストを検索");
setButtonIcon(document.querySelector("#add-track-form button[type='submit']"), "add", "曲を追加");
setButtonIcon(lookupWordButton, "search", "辞書を検索");
setButtonIcon(translateSelectionButton, "translate", "選択部分を和訳");
setButtonIcon(appendTranslationButton, "append", "和訳欄に追加");
setButtonIcon(songNotesForm.querySelector(".save-notes-button"), "save", "歌詞と和訳を保存");
setButtonIcon(document.querySelector("#save-translation-endpoint-button"), "save", "翻訳URLを保存");
setButtonIcon(cancelRenameButton, "cancel", "キャンセル");
setButtonIcon(renameForm.querySelector("[type='submit']"), "confirm", "変更を保存");

const lyricsNoteField = {
  input: lyricsInput,
  display: lyricsDisplay,
  actionButton: lyricsPasteButton,
  name: "歌詞",
  extras: lyricsPanel.querySelector(".dictionary-controls")
};
const translationNoteField = {
  input: translationInput,
  display: translationDisplay,
  actionButton: translationPasteButton,
  name: "和訳"
};

function updateNoteField(field, value, isEditing) {
  if (typeof value !== "string") value = "";
  const hasSavedValue = value.length > 0;
  const isDisplayingSavedValue = hasSavedValue && !isEditing;
  field.input.value = value;
  field.display.textContent = value;
  field.display.hidden = !isDisplayingSavedValue;
  field.input.hidden = isDisplayingSavedValue;
  setButtonIcon(
    field.actionButton,
    isDisplayingSavedValue ? "edit" : "paste",
    isDisplayingSavedValue ? `${field.name}を編集` : `${field.name}を貼り付け`
  );
  if (field.extras) field.extras.hidden = field.input.hidden;
}

function updateNotesSaveButton() {
  songNotesForm.querySelector(".save-notes-button").hidden = lyricsInput.hidden && translationInput.hidden;
}

function editNoteField(field, value) {
  updateNoteField(field, value, true);
  updateNotesSaveButton();
  notesStatus.textContent = "";
  field.input.focus();
}

function handleNoteFieldAction(field) {
  if (!field.display.hidden) {
    editNoteField(field, field.input.value);
    return;
  }
  void pasteIntoField(field.input, notesStatus, field.name);
}

lyricsPasteButton.addEventListener("click", () => handleNoteFieldAction(lyricsNoteField));
translationPasteButton.addEventListener("click", () => handleNoteFieldAction(translationNoteField));

async function copyTextToClipboard(text, status, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = successMessage;
  } catch (error) {
    console.error("Could not copy text to the clipboard.", error);
    status.textContent = "コピーできませんでした。HTTPS接続とブラウザの権限をご確認ください。";
  }
}

async function pasteIntoField(field, status, fieldName, singleLine = false) {
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
      throw new Error("Clipboard reading is unavailable.");
    }
    let text = await navigator.clipboard.readText();
    if (singleLine) text = text.replace(/\s+/g, " ").trim();
    if (!text) {
      status.textContent = "クリップボードに貼り付ける内容がありません。";
      return;
    }

    const start = field.selectionStart;
    const end = field.selectionEnd;
    const pastedValue = field.value.slice(0, start) + text + field.value.slice(end);
    if (field.maxLength >= 0 && pastedValue.length > field.maxLength) {
      status.textContent = `貼り付けると${fieldName}の文字数上限を超えます。`;
      return;
    }

    field.setRangeText(text, start, end, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
    status.textContent = `${fieldName}に貼り付けました。`;
  } catch (error) {
    console.error("Could not paste text from the clipboard.", error);
    status.textContent = "貼り付けできませんでした。HTTPS接続とブラウザの権限をご確認ください。";
  }
}

function setNotesTab(tab, focusTab = false) {
  const showLyrics = tab === "lyrics";
  lyricsTab.setAttribute("aria-selected", String(showLyrics));
  lyricsTab.tabIndex = showLyrics ? 0 : -1;
  lyricsTab.classList.toggle("is-active", showLyrics);
  translationTab.setAttribute("aria-selected", String(!showLyrics));
  translationTab.tabIndex = showLyrics ? -1 : 0;
  translationTab.classList.toggle("is-active", !showLyrics);
  lyricsPanel.hidden = !showLyrics;
  translationPanel.hidden = showLyrics;
  if (focusTab) (showLyrics ? lyricsTab : translationTab).focus();
}

function setRecommendationTab(tab, focusTab = false) {
  const showSetlist = tab === "setlist";
  setlistTab.setAttribute("aria-selected", String(showSetlist));
  setlistTab.tabIndex = showSetlist ? 0 : -1;
  setlistTab.classList.toggle("is-active", showSetlist);
  popularSongsTab.setAttribute("aria-selected", String(!showSetlist));
  popularSongsTab.tabIndex = showSetlist ? -1 : 0;
  popularSongsTab.classList.toggle("is-active", !showSetlist);
  setlistPanel.hidden = !showSetlist;
  popularSongsPanel.hidden = showSetlist;
  if (focusTab) (showSetlist ? setlistTab : popularSongsTab).focus();
}

lyricsTab.addEventListener("click", () => setNotesTab("lyrics"));
translationTab.addEventListener("click", () => setNotesTab("translation"));
[lyricsTab, translationTab].forEach((tab) => {
  tab.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft" || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const currentIndex = [lyricsTab, translationTab].indexOf(tab);
      const nextIndex = event.key === "Home"
        ? 0
        : event.key === "End"
          ? 1
          : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + 2) % 2;
      const nextTab = nextIndex === 0 ? "lyrics" : "translation";
      setNotesTab(nextTab, true);
    }
  });
});

setlistTab.addEventListener("click", () => setRecommendationTab("setlist"));
popularSongsTab.addEventListener("click", () => setRecommendationTab("popular"));
[setlistTab, popularSongsTab].forEach((tab) => {
  tab.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft" || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const currentIndex = [setlistTab, popularSongsTab].indexOf(tab);
      const nextIndex = event.key === "Home"
        ? 0
        : event.key === "End"
          ? 1
          : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + 2) % 2;
      setRecommendationTab(nextIndex === 0 ? "setlist" : "popular", true);
    }
  });
});

function showView(viewId) {
  document.querySelectorAll(".app-view").forEach((view) => {
    view.hidden = view.id !== viewId;
  });
  const navViewId = viewId === "songs-view" || viewId === "detail-view" ? "artists-view" : viewId;
  document.querySelectorAll(".primary-nav [data-view-target]").forEach((button) => {
    const isCurrent = button.dataset.viewTarget === navViewId;
    button.classList.toggle("is-active", isCurrent);
    if (isCurrent) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view-target]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.viewTarget));
});

document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  showView("home-view");
});

function openDatabase() {
  if (!("indexedDB" in window)) {
    return Promise.reject(new Error("このブラウザではIndexedDBを利用できません。"));
  }
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, databaseVersion);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(artistStoreName)) {
        database.createObjectStore(artistStoreName, { keyPath: "artistKey" });
      }
      if (!database.objectStoreNames.contains(songStoreName)) {
        const store = database.createObjectStore(songStoreName, { keyPath: "id" });
        store.createIndex("artistKey", "artistKey", { unique: false });
        store.createIndex("artistTitle", ["artistKey", "titleKey"], { unique: true });
      }
      if (!database.objectStoreNames.contains(legacyTrackStoreName)) {
        database.createObjectStore(legacyTrackStoreName, { keyPath: "artistKey" });
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = undefined;
      };
      resolve(database);
    };
    request.onerror = () => reject(request.error || new Error("データベースを開けませんでした。"));
    request.onblocked = () => reject(new Error("別のタブがデータベースを使用中です。"));
  });
  return databasePromise;
}

function readDatabase(database) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [artistStoreName, songStoreName, legacyTrackStoreName],
      "readonly"
    );
    const requests = [
      transaction.objectStore(artistStoreName).getAll(),
      transaction.objectStore(songStoreName).getAll(),
      transaction.objectStore(legacyTrackStoreName).getAll()
    ];
    const values = [];
    requests.forEach((request, index) => {
      request.onsuccess = () => {
        values[index] = request.result;
      };
      request.onerror = () => reject(request.error || new Error("保存データを読み込めませんでした。"));
    });
    transaction.oncomplete = () => resolve({
      artists: values[0] || [],
      songs: values[1] || [],
      legacyTracks: values[2] || []
    });
    transaction.onabort = () => reject(transaction.error || new Error("保存データの読み込みに失敗しました。"));
  });
}

function normalizeArtist(artist) {
  return artist.trim().toLocaleLowerCase();
}

function normalizeTitle(title) {
  return title.trim().toLocaleLowerCase();
}

function songId(artistKey, titleKey) {
  return `${artistKey}\u0000${titleKey}`;
}

function makeSong(artist, title, lyrics, translation) {
  const artistKey = normalizeArtist(artist);
  const titleKey = normalizeTitle(title);
  return {
    id: songId(artistKey, titleKey),
    artistKey,
    artist,
    title,
    titleKey,
    lyrics,
    translation,
    updatedAt: Date.now()
  };
}

function saveRecords(
  artistRecords,
  songRecords,
  deletedArtistKeys = [],
  deletedSongIds = [],
  deletedLegacyTrackKeys = []
) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [artistStoreName, songStoreName, legacyTrackStoreName],
      "readwrite"
    );
    const artistStore = transaction.objectStore(artistStoreName);
    const songStore = transaction.objectStore(songStoreName);
    const legacyTrackStore = transaction.objectStore(legacyTrackStoreName);
    deletedArtistKeys.forEach((key) => artistStore.delete(key));
    deletedSongIds.forEach((id) => songStore.delete(id));
    deletedLegacyTrackKeys.forEach((key) => legacyTrackStore.delete(key));
    artistRecords.forEach((artist) => artistStore.put(artist));
    songRecords.forEach((song) => songStore.put(song));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("データを保存できませんでした。"));
    transaction.onabort = () => reject(transaction.error || new Error("データの保存に失敗しました。"));
  }));
}

function parseLegacyTracks() {
  try {
    const saved = localStorage.getItem(legacyStorageKey);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("以前の曲データの形式が正しくありません。");
    }
    return Object.entries(parsed).flatMap(([artistKey, titles]) => (
      Array.isArray(titles)
        ? titles.filter((title) => typeof title === "string")
          .map((title) => makeSong(artistKey, title, "", ""))
        : []
    ));
  } catch (error) {
    console.warn("以前の曲データを確認できませんでした。", error);
    return [];
  }
}

async function initializeStorage() {
  try {
    const database = await openDatabase();
    const existing = await readDatabase(database);
    const artistRecords = existing.artists.slice();
    const songRecords = existing.songs.slice();
    const knownArtists = new Set(artistRecords.map((artist) => artist.artistKey));
    const knownSongs = new Set(songRecords.map((song) => song.id));
    const legacySongs = [...existing.legacyTracks.flatMap((record) => (
      typeof record.artistKey === "string" && Array.isArray(record.tracks)
        ? record.tracks.filter((title) => typeof title === "string")
          .map((title) => makeSong(record.artistKey, title, "", ""))
        : []
    )), ...parseLegacyTracks()];

    legacySongs.forEach((song) => {
      if (!knownSongs.has(song.id)) {
        songRecords.push(song);
        knownSongs.add(song.id);
      }
      if (!knownArtists.has(song.artistKey)) {
        artistRecords.push({ artistKey: song.artistKey, name: song.artist });
        knownArtists.add(song.artistKey);
      }
    });
    if (artistRecords.length !== existing.artists.length || songRecords.length !== existing.songs.length) {
      await saveRecords(
        artistRecords.filter((artist) => !existing.artists.some((saved) => saved.artistKey === artist.artistKey)),
        songRecords.filter((song) => !existing.songs.some((saved) => saved.id === song.id))
      );
    }
    artists = artistRecords;
    songs = songRecords;
    try {
      localStorage.removeItem(legacyStorageKey);
    } catch (error) {
      console.warn("以前の曲データを削除できませんでした。", error);
    }
    renderArtists();
    storageStatus.textContent = "アーティスト・曲・歌詞はこの端末に保存されます。";
    return true;
  } catch (error) {
    console.error("保存データを読み込めませんでした。", error);
    storageStatus.textContent = "データを読み込めませんでした。ブラウザの設定をご確認ください。";
    return false;
  }
}

function findSong(artist, title) {
  const id = songId(normalizeArtist(artist), normalizeTitle(title));
  return songs.find((song) => song.id === id);
}

function getTracks(artist) {
  const key = normalizeArtist(artist);
  const record = artists.find((item) => item.artistKey === key);
  const trackRenames = record && record.trackRenames ? record.trackRenames : {};
  const demo = (demoTracks[key] || []).map((title) => (
    trackRenames[normalizeTitle(title)] || title
  ));
  const saved = songs.filter((song) => song.artistKey === key).map((song) => song.title);
  return [...demo, ...saved.filter((title) => !demo.some((demoTitle) => normalizeTitle(demoTitle) === normalizeTitle(title)))];
}

function getDemoTrackSourceKey(artist, title) {
  const key = normalizeArtist(artist);
  const record = artists.find((item) => item.artistKey === key);
  const trackRenames = record && record.trackRenames ? record.trackRenames : {};
  const demo = demoTracks[key] || [];
  const source = demo.find((demoTitle) => (
    normalizeTitle(trackRenames[normalizeTitle(demoTitle)] || demoTitle) === normalizeTitle(title)
  ));
  return source ? normalizeTitle(source) : null;
}

function showEmptyMessage(message) {
  const empty = document.createElement("div");
  empty.className = "empty-state";
  const note = document.createElement("span");
  note.className = "empty-note";
  note.setAttribute("aria-hidden", "true");
  note.textContent = "♫";
  const text = document.createElement("p");
  text.textContent = message;
  empty.append(note, text);
  trackList.replaceChildren(empty);
}

function ensureArtist(artist) {
  const key = normalizeArtist(artist);
  let record = artists.find((item) => item.artistKey === key);
  if (!record) {
    record = { artistKey: key, name: artist.trim() };
    artists.push(record);
  }
  return record;
}

function createArtistRow(artist) {
  const row = document.createElement("div");
  row.className = "artist-card-row";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "artist-card";
  const cover = document.createElement("span");
  cover.className = "artist-card-cover";
  cover.setAttribute("aria-hidden", "true");
  cover.textContent = artist.name.slice(0, 1).toLocaleUpperCase();
  const name = document.createElement("span");
  name.className = "artist-card-name";
  name.textContent = artist.name;
  const arrow = document.createElement("span");
  arrow.className = "artist-card-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "›";
  button.append(cover, name, arrow);
  button.setAttribute("aria-pressed", String(normalizeArtist(activeArtist) === artist.artistKey));
  button.addEventListener("click", () => void selectArtist(artist));

  const favoriteButton = createIconButton(
    "star",
    "favorite-toggle",
    artist.isFavorite
      ? `お気に入りから削除: ${artist.name}`
      : `お気に入りに追加: ${artist.name}`
  );
  favoriteButton.setAttribute("aria-pressed", String(Boolean(artist.isFavorite)));
  favoriteButton.addEventListener("click", () => void toggleFavorite(artist, favoriteButton));

  const iconRenameButton = createIconButton(
    "edit",
    "rename-item-button",
    `アーティスト名を変更: ${artist.name}`
  );
  iconRenameButton.addEventListener("click", () => openRenameDialog({
    type: "artist",
    artistKey: artist.artistKey
  }));
  const deleteButton = createIconButton(
    "trash",
    "rename-item-button delete-item-button",
    `アーティストを削除: ${artist.name}`
  );
  deleteButton.addEventListener("click", () => void deleteArtist(artist, deleteButton));
  row.append(button, favoriteButton, iconRenameButton, deleteButton);
  return row;
}

function setArtistActionStatus(message) {
  artistListStatus.textContent = message;
  homeArtistStatus.textContent = message;
}

async function deleteArtist(artist, button) {
  const songIds = songs
    .filter((song) => song.artistKey === artist.artistKey)
    .map((song) => song.id);
  const confirmation = window.confirm(
    `${artist.name}と関連する${songIds.length}曲・歌詞・和訳を削除します。この操作は元に戻せません。よろしいですか？`
  );
  if (!confirmation) return;
  if (!(await storageReady)) {
    setArtistActionStatus("保存機能を利用できません。ブラウザの設定をご確認ください。");
    return;
  }

  button.disabled = true;
  try {
    await saveRecords([], [], [artist.artistKey], songIds, [artist.artistKey]);
    artists = artists.filter((item) => item.artistKey !== artist.artistKey);
    songs = songs.filter((song) => song.artistKey !== artist.artistKey);
    if (normalizeArtist(activeArtist) === artist.artistKey) {
      activeArtist = "";
      selectedSong = null;
      selectedButton = null;
    }
    renderArtists();
    setArtistActionStatus(`${artist.name}と関連するデータを削除しました。`);
  } catch (error) {
    console.error("The artist and its songs could not be deleted from IndexedDB.", error);
    setArtistActionStatus("アーティストと関連データを削除できませんでした。");
    button.disabled = false;
  }
}

async function toggleFavorite(artist, button) {
  if (!(await storageReady)) {
    setArtistActionStatus("保存機能を利用できません。ブラウザの設定をご確認ください。");
    return;
  }
  button.disabled = true;
  const updatedArtist = { ...artist, isFavorite: !artist.isFavorite };
  try {
    await saveRecords([updatedArtist], []);
    artists = artists.map((item) => item.artistKey === artist.artistKey ? updatedArtist : item);
    setArtistActionStatus(updatedArtist.isFavorite
      ? `${updatedArtist.name}をお気に入りに追加しました。`
      : `${updatedArtist.name}をお気に入りから削除しました。`);
    renderArtists();
  } catch (error) {
    console.error("The artist favorite could not be saved to IndexedDB.", error);
    setArtistActionStatus("お気に入りを保存できませんでした。ブラウザの空き容量をご確認ください。");
    button.disabled = false;
  }
}

function renderArtists() {
  artistList.replaceChildren();
  homeArtistList.replaceChildren();
  const sortedArtists = artists.slice().sort((a, b) => a.name.localeCompare(b.name));
  sortedArtists.forEach((artist) => {
    artistList.append(createArtistRow(artist));
    if (artist.isFavorite) homeArtistList.append(createArtistRow(artist));
  });
  if (!artists.length) {
    const message = document.createElement("span");
    message.className = "collection-empty";
    message.textContent = "まだアーティストがいません。アーティストを探して追加しましょう。";
    artistList.append(message);
  }
  if (!artists.some((artist) => artist.isFavorite)) {
    const message = document.createElement("span");
    message.className = "collection-empty";
    message.textContent = "星マークでお気に入りにしたアーティストがここに表示されます。";
    homeArtistList.append(message);
  }
}

function resetDictionaryResults() {
  lookupRequestId += 1;
  lookupWordButton.disabled = false;
  translateSelectionButton.disabled = false;
  dictionaryResults.hidden = true;
  dictionaryTitle.textContent = "";
  dictionaryContent.replaceChildren();
  dictionaryContent.classList.remove("translation-result");
  appendTranslationButton.hidden = true;
}

function getSelectedText() {
  return lyricsInput.value.slice(lyricsInput.selectionStart, lyricsInput.selectionEnd).trim();
}

function showLookupMessage(title, message) {
  dictionaryResults.hidden = false;
  dictionaryTitle.textContent = title;
  dictionaryContent.textContent = message;
  dictionaryContent.classList.remove("translation-result");
  appendTranslationButton.hidden = true;
}

function setLookupButtonsDisabled(disabled) {
  lookupWordButton.disabled = disabled;
  translateSelectionButton.disabled = disabled;
}

function getTranslationEndpoint(value) {
  let endpoint;
  try {
    endpoint = new URL(value.trim());
  } catch {
    return null;
  }
  if (
    endpoint.protocol !== "https:" ||
    endpoint.hostname !== "script.google.com" ||
    endpoint.username ||
    endpoint.password ||
    !/^\/macros\/s\/[^/]+\/exec$/.test(endpoint.pathname) ||
    endpoint.search ||
    endpoint.hash
  ) {
    return null;
  }
  return endpoint;
}

function requestTranslation(text, endpoint) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const callbackName = `${translationCallbackPrefix}${Date.now().toString(36)}_${++translationCallbackSequence}`;
    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timeoutId);
      script.remove();
      delete window[callbackName];
    };
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback(value);
    };
    const timeoutId = window.setTimeout(() => {
      finish(reject, new Error("翻訳がタイムアウトしました。接続設定と通信状態を確認してください。"));
    }, 30000);

    window[callbackName] = (result) => {
      if (!result || result.ok !== true || typeof result.translation !== "string") {
        finish(reject, new Error(result && result.error ? result.error : "翻訳結果を受け取れませんでした。"));
        return;
      }
      finish(resolve, result.translation);
    };
    endpoint.searchParams.set("callback", callbackName);
    endpoint.searchParams.set("text", text);
    if (endpoint.href.length > 1800) {
      finish(reject, new Error("選択範囲が長すぎます。6行以内の短い範囲を選択してください。"));
      return;
    }
    script.onerror = () => finish(reject, new Error("Apps Scriptに接続できません。URL・公開設定・通信状態を確認してください。"));
    script.src = endpoint.href;
    document.head.append(script);
  });
}

try {
  translationEndpointInput.value = localStorage.getItem(translationEndpointStorageKey) || "";
  translationSettingsStatus.textContent = translationEndpointInput.value
    ? "翻訳URLをこの端末から読み込みました。"
    : "初回はApps ScriptのウェブアプリURLを設定してください。";
} catch (error) {
  console.error("Could not read the saved Apps Script URL.", error);
  translationSettingsStatus.textContent = "端末内保存が使えません。URLを入力すれば、この画面を開いている間は翻訳できます。";
}

saveTranslationEndpointButton.addEventListener("click", () => {
  const endpoint = getTranslationEndpoint(translationEndpointInput.value);
  if (!endpoint) {
    translationSettingsStatus.textContent = "Apps Scriptの /exec URLを入力してください。";
    return;
  }
  translationEndpointInput.value = endpoint.href;
  try {
    localStorage.setItem(translationEndpointStorageKey, endpoint.href);
    translationSettingsStatus.textContent = "翻訳URLをこの端末に保存しました。";
  } catch (error) {
    console.error("Could not save the Apps Script URL.", error);
    translationSettingsStatus.textContent = "端末内に保存できませんでした。URLを入力したままなら翻訳できます。";
  }
});

function renderDictionaryResults(word, entries) {
  dictionaryResults.hidden = false;
  dictionaryTitle.textContent = `${word} の辞書結果`;
  dictionaryContent.replaceChildren();
  dictionaryContent.classList.remove("translation-result");
  appendTranslationButton.hidden = true;

  const validEntries = entries.filter((entry) => entry && Array.isArray(entry.meanings));
  if (!validEntries.length) {
    dictionaryContent.textContent = "この単語の辞書データは見つかりませんでした。";
    return;
  }

  validEntries.slice(0, 3).forEach((entry) => {
    const article = document.createElement("article");
    article.className = "dictionary-entry";
    const wordHeading = document.createElement("h4");
    wordHeading.textContent = entry.word || word;
    article.append(wordHeading);

    if (entry.phonetic) {
      const phonetic = document.createElement("p");
      phonetic.className = "dictionary-phonetic";
      phonetic.textContent = entry.phonetic;
      article.append(phonetic);
    }

    let definitionCount = 0;
    entry.meanings.forEach((meaning) => {
      if (definitionCount >= 8 || !meaning || !Array.isArray(meaning.definitions)) return;
      const meaningSection = document.createElement("div");
      meaningSection.className = "dictionary-meaning";
      const partOfSpeech = document.createElement("p");
      partOfSpeech.className = "dictionary-part-of-speech";
      partOfSpeech.textContent = meaning.partOfSpeech || "意味";
      const definitions = document.createElement("ol");
      meaning.definitions.slice(0, 8 - definitionCount).forEach((definition) => {
        if (!definition || typeof definition.definition !== "string") return;
        const item = document.createElement("li");
        item.append(document.createTextNode(definition.definition));
        if (typeof definition.example === "string" && definition.example) {
          const example = document.createElement("span");
          example.className = "dictionary-example";
          example.textContent = `例: ${definition.example}`;
          item.append(example);
        }
        definitions.append(item);
        definitionCount += 1;
      });
      if (definitions.childElementCount) {
        meaningSection.append(partOfSpeech, definitions);
        article.append(meaningSection);
      }
    });

    if (article.querySelector(".dictionary-meaning")) dictionaryContent.append(article);
  });

  if (!dictionaryContent.childElementCount) {
    dictionaryContent.textContent = "この単語の辞書データは見つかりませんでした。";
  }
}

lookupWordButton.addEventListener("click", async () => {
  const selectedText = getSelectedText();
  const word = selectedText.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
  if (!word) {
    showLookupMessage("検索する単語を選択してください", "歌詞欄で英単語を選択してから「辞書検索」を押してください。");
    lyricsInput.focus();
    return;
  }
  if (!/^[A-Za-z]+(?:['-][A-Za-z]+)*$/.test(word)) {
    showLookupMessage("1語ずつ検索してください", "熟語や文章の和訳には「選択部分を和訳」を使ってください。");
    return;
  }

  const requestId = ++lookupRequestId;
  setLookupButtonsDisabled(true);
  dictionaryResults.hidden = false;
  dictionaryTitle.textContent = `${word} を検索中...`;
  dictionaryContent.replaceChildren();
  dictionaryContent.classList.remove("translation-result");
  appendTranslationButton.hidden = true;
  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`
    );
    if (requestId !== lookupRequestId) return;
    if (response.status === 404) {
      dictionaryTitle.textContent = `${word} は見つかりませんでした`;
      dictionaryContent.textContent = "スペルを確認して、もう一度検索してください。";
      return;
    }
    if (!response.ok) throw new Error(`Free Dictionary API returned ${response.status}.`);
    const entries = await response.json();
    if (requestId === lookupRequestId) renderDictionaryResults(word, entries);
  } catch (error) {
    if (requestId !== lookupRequestId) return;
    console.error("Dictionary lookup failed.", error);
    dictionaryTitle.textContent = "辞書を検索できませんでした";
    dictionaryContent.textContent = "オンライン接続を確認して、もう一度お試しください。";
  } finally {
    if (requestId === lookupRequestId) setLookupButtonsDisabled(false);
  }
});

appendTranslationButton.addEventListener("click", () => {
  const translation = dictionaryContent.textContent;
  if (!translation || !dictionaryContent.classList.contains("translation-result")) return;
  const separator = translationInput.value && !translationInput.value.endsWith("\n") ? "\n" : "";
  translationInput.value += separator + translation;
  notesStatus.textContent = "和訳欄に追加しました。内容を確認して「歌詞と和訳を保存」を押してください。";
  setNotesTab("translation");
  translationInput.focus();
});

translateSelectionButton.addEventListener("click", async () => {
  const selectedText = getSelectedText();
  const endpoint = getTranslationEndpoint(translationEndpointInput.value);
  if (!selectedText) {
    showLookupMessage("和訳する範囲を選択してください", "歌詞欄で英語の単語・熟語、または最大6行を選択してください。");
    lyricsInput.focus();
    return;
  }
  if (selectedText.length > 1200 || selectedText.split(/\r?\n/).length > 6) {
    showLookupMessage("選択範囲が長すぎます", "最大6行・1,200文字以内の範囲を選択してください。");
    return;
  }
  if (!endpoint) {
    showLookupMessage("翻訳URLを設定してください", "「翻訳の接続設定」にApps Scriptの /exec URLを入力して保存してください。");
    translationEndpointInput.focus();
    return;
  }

  const requestId = ++lookupRequestId;
  setLookupButtonsDisabled(true);
  dictionaryResults.hidden = false;
  dictionaryTitle.textContent = "選択部分を翻訳中...";
  dictionaryContent.replaceChildren();
  dictionaryContent.classList.remove("translation-result");
  appendTranslationButton.hidden = true;
  try {
    const translation = await requestTranslation(selectedText, endpoint);
    if (requestId !== lookupRequestId) return;
    dictionaryTitle.textContent = "和訳";
    dictionaryContent.textContent = translation;
    dictionaryContent.classList.add("translation-result");
    appendTranslationButton.hidden = false;
  } catch (error) {
    if (requestId !== lookupRequestId) return;
    console.error("Translation failed.", error);
    showLookupMessage("翻訳できませんでした", error.message || "接続設定と通信状態を確認してください。");
  } finally {
    if (requestId === lookupRequestId) setLookupButtonsDisabled(false);
  }
});

function selectTrack(button, title) {
  const song = findSong(activeArtist, title);
  selectedSong = { artist: activeArtist, title };
  resetDictionaryResults();
  if (selectedButton) selectedButton.setAttribute("aria-pressed", "false");
  selectedButton = button;
  selectedButton.setAttribute("aria-pressed", "true");
  selectedTitle.textContent = title;
  selectedArtist.textContent = activeArtist;
  selectionPanel.hidden = false;
  songNotesForm.hidden = false;
  setNotesTab("lyrics");
  updateNoteField(lyricsNoteField, song ? song.lyrics : "", false);
  updateNoteField(translationNoteField, song ? song.translation : "", false);
  updateNotesSaveButton();
  notesStatus.textContent = song && (song.lyrics || song.translation)
    ? "保存済みの歌詞・和訳を表示しています。"
    : "歌詞と和訳を入力して保存してください。";
  showView("detail-view");
}

function renderTracks() {
  const tracks = getTracks(activeArtist);
  trackList.replaceChildren();
  selectedButton = null;
  selectedSong = null;
  resetDictionaryResults();
  selectionPanel.hidden = true;
  songNotesForm.hidden = true;
  resultsTitle.textContent = `${activeArtist} の曲`;
  resultsCaption.textContent = tracks.length
    ? "気になる曲を選んで歌詞・和訳を記録"
    : "曲名を手入力してリストに追加できます";
  trackCount.hidden = false;
  trackCount.textContent = `${tracks.length} 曲`;
  addTrackForm.hidden = false;

  if (!tracks.length) {
    showEmptyMessage("まだ曲がありません。下のフォームから追加できます。");
    return;
  }
  tracks.forEach((title) => {
    const row = document.createElement("div");
    row.className = "track-row";
    const button = document.createElement("button");
    button.className = "track-item";
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    const icon = document.createElement("span");
    icon.className = "track-play";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "♫";
    const name = document.createElement("span");
    name.className = "track-name";
    name.textContent = title;
    const arrow = document.createElement("span");
    arrow.className = "track-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "›";
    button.append(icon, name, arrow);
    button.addEventListener("click", () => selectTrack(button, title));
    const iconRenameButton = createIconButton(
      "edit",
      "rename-item-button",
      `曲名を変更: ${title}`
    );
    iconRenameButton.addEventListener("click", () => openRenameDialog({
      type: "track",
      artistKey: normalizeArtist(activeArtist),
      title
    }));
    row.append(button, iconRenameButton);
    trackList.append(row);
  });
}

function openRenameDialog(target) {
  const isArtist = target.type === "artist";
  const artist = artists.find((item) => item.artistKey === target.artistKey);
  if (!artist) return;
  const currentName = isArtist
    ? artist.name
    : (getTracks(artist.name).find((title) => normalizeTitle(title) === normalizeTitle(target.title)) || "");
  if (!currentName) return;
  renameTarget = target;
  renameDialogTitle.textContent = isArtist ? "アーティスト名を変更" : "曲名を変更";
  renameLabel.textContent = isArtist ? "新しいアーティスト名" : "新しい曲名";
  renameInput.value = currentName;
  renameStatus.textContent = "";
  if (!renameDialog.open) renameDialog.showModal();
  renameInput.focus();
  renameInput.select();
}

function renameValidationError(message) {
  const error = new Error(message);
  error.name = "RenameValidationError";
  return error;
}

async function renameArtist(artistKey, newName) {
  if (!(await storageReady)) throw new Error("保存機能を利用できません。ブラウザの設定をご確認ください。");
  const artist = artists.find((item) => item.artistKey === artistKey);
  if (!artist) throw renameValidationError("アーティストが見つかりません。画面を更新してください。");
  const newKey = normalizeArtist(newName);
  if (!newKey) throw renameValidationError("アーティスト名を入力してください。");
  const duplicate = artists.some((item) => item.artistKey !== artistKey && item.artistKey === newKey);
  const conflictsWithDemo = newKey !== artistKey && Object.prototype.hasOwnProperty.call(demoTracks, newKey);
  if (duplicate || conflictsWithDemo) {
    throw renameValidationError("同じ名前がすでに使われています。別の名前を入力してください。");
  }
  if (newName === artist.name) return;

  const oldSongs = songs.filter((song) => song.artistKey === artistKey);
  const tracksToMove = newKey === artistKey
    ? oldSongs.map((song) => song.title)
    : getTracks(artist.name);
  const renamedSongs = tracksToMove.map((title) => {
    const savedSong = findSong(artist.name, title);
    return makeSong(
      newName,
      title,
      savedSong ? savedSong.lyrics : "",
      savedSong ? savedSong.translation : ""
    );
  });
  const renamedArtist = { ...artist, artistKey: newKey, name: newName };
  const deleteOldRecords = newKey !== artistKey;
  await saveRecords(
    [renamedArtist],
    renamedSongs,
    deleteOldRecords ? [artistKey] : [],
    deleteOldRecords ? oldSongs.map((song) => song.id) : []
  );

  artists = artists.filter((item) => item.artistKey !== artistKey);
  artists.push(renamedArtist);
  songs = songs.filter((song) => song.artistKey !== artistKey);
  songs.push(...renamedSongs);
  if (normalizeArtist(activeArtist) === artistKey) activeArtist = newName;
  renderArtists();
  if (!document.querySelector("#songs-view").hidden) renderTracks();
}

async function renameTrack(artistKey, oldTitle, newTitle) {
  if (!(await storageReady)) throw new Error("保存機能を利用できません。ブラウザの設定をご確認ください。");
  const artist = artists.find((item) => item.artistKey === artistKey);
  if (!artist) throw renameValidationError("アーティストが見つかりません。画面を更新してください。");
  const tracks = getTracks(artist.name);
  const currentTitle = tracks.find((title) => normalizeTitle(title) === normalizeTitle(oldTitle));
  if (!currentTitle) throw renameValidationError("曲が見つかりません。画面を更新してください。");
  const newKey = normalizeTitle(newTitle);
  if (!newKey) throw renameValidationError("曲名を入力してください。");
  const duplicate = tracks.some((title) => (
    normalizeTitle(title) !== normalizeTitle(currentTitle) && normalizeTitle(title) === newKey
  ));
  if (duplicate) throw renameValidationError("同じ曲名がすでにあります。別の名前を入力してください。");

  const existingSong = findSong(artist.name, currentTitle);
  const renamedSong = makeSong(
    artist.name,
    newTitle,
    existingSong ? existingSong.lyrics : "",
    existingSong ? existingSong.translation : ""
  );
  const demoSourceKey = getDemoTrackSourceKey(artist.name, currentTitle);
  let updatedArtist = artist;
  if (demoSourceKey !== null) {
    const trackRenames = { ...(artist.trackRenames || {}) };
    trackRenames[demoSourceKey] = newTitle;
    updatedArtist = { ...artist, trackRenames };
  }
  await saveRecords(
    demoSourceKey === null ? [] : [updatedArtist],
    [renamedSong],
    [],
    existingSong && existingSong.id !== renamedSong.id ? [existingSong.id] : []
  );

  if (updatedArtist !== artist) {
    artists = artists.map((item) => item.artistKey === artistKey ? updatedArtist : item);
  }
  songs = songs.filter((song) => (
    (!existingSong || song.id !== existingSong.id) && song.id !== renamedSong.id
  ));
  songs.push(renamedSong);
  renderTracks();
}

renameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (savingRename || !renameTarget) return;
  const newName = renameInput.value.trim();
  if (!newName) {
    renameStatus.textContent = "名前を入力してください。";
    renameInput.focus();
    return;
  }

  savingRename = true;
  renameForm.querySelector('button[type="submit"]').disabled = true;
  try {
    if (renameTarget.type === "artist") {
      await renameArtist(renameTarget.artistKey, newName);
    } else {
      await renameTrack(renameTarget.artistKey, renameTarget.title, newName);
    }
    renameDialog.close();
  } catch (error) {
    if (error.name !== "RenameValidationError") console.error("The name could not be changed.", error);
    renameStatus.textContent = error.message || "変更を保存できませんでした。";
  } finally {
    savingRename = false;
    renameForm.querySelector('button[type="submit"]').disabled = false;
  }
});

cancelRenameButton.addEventListener("click", () => renameDialog.close());
renameDialog.addEventListener("close", () => {
  renameTarget = null;
  renameStatus.textContent = "";
});

async function loadSetlist(mbid) {
  const requestId = ++setlistRequestId;
  artistInfoPanel.hidden = false;
  setRecommendationTab("setlist");
  setlistStatus.textContent = "セットリストを読み込み中...";
  popularSongsStatus.textContent = "人気曲を読み込み中...";
  setlistRankingList.replaceChildren();
  popularSongsList.replaceChildren();
  setlistCopyStatus.textContent = "";
  popularSongsCopyStatus.textContent = "";

  const url = new URL(artistApiEndpoint);
  url.searchParams.set("mbid", mbid);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`セットリストの取得に失敗しました（HTTP ${response.status}）。`);
    const data = await response.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("セットリストの形式が正しくありません。");
    }
    const setlistRanking = parseRecommendedSongs(
      data.setlistRanking === undefined ? data.songStats : data.setlistRanking,
      "セットリスト情報"
    );
    const popularSongs = parseRecommendedSongs(data.popularSongs, "人気曲情報");
    if (requestId !== setlistRequestId) return;

    renderRecommendedSongs(
      setlistRanking,
      setlistRankingList,
      setlistStatus,
      setlistCopyStatus,
      "セットリストが見つかりませんでした。"
    );
    renderRecommendedSongs(
      popularSongs,
      popularSongsList,
      popularSongsStatus,
      popularSongsCopyStatus,
      "人気曲が見つかりませんでした。"
    );
  } catch (error) {
    if (requestId !== setlistRequestId) return;
    console.error("The setlist could not be loaded from the API.", error);
    setlistStatus.textContent = "セットリストを取得できませんでした。通信状態をご確認ください。";
    popularSongsStatus.textContent = "人気曲を取得できませんでした。通信状態をご確認ください。";
  }
}

function parseRecommendedSongs(items, label) {
  if (items === undefined) return [];
  if (!Array.isArray(items)) throw new Error(`${label}の形式が正しくありません。`);
  return items.map((item) => {
    const song = typeof item === "string"
      ? item
      : item && typeof item === "object" && !Array.isArray(item)
        ? item.song || item.title || item.track_name || item.recording_name || item.name
        : "";
    if (typeof song !== "string" || !song.trim()) {
      throw new Error(`${label}の形式が正しくありません。`);
    }

    let count;
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const countKey = ["count", "listenCount", "listen_count", "total_listen_count"]
        .find((key) => item[key] !== undefined);
      if (countKey !== undefined) {
        if (typeof item[countKey] !== "number" || !Number.isFinite(item[countKey])) {
          throw new Error(`${label}の形式が正しくありません。`);
        }
        count = item[countKey];
      }
    }
    return { song: song.trim(), count };
  });
}

function renderRecommendedSongs(items, list, status, copyStatus, emptyMessage) {
  list.replaceChildren();
  items.forEach((item) => {
    const row = document.createElement("li");
    const title = document.createElement("span");
    title.className = "song-stats-title";
    title.textContent = item.song;
    row.append(title);
    if (item.count !== undefined) {
      const count = document.createElement("span");
      count.className = "song-stats-count";
      count.textContent = `${item.count} 回`;
      row.append(count);
    }
    const copyButton = createIconButton(
      "copy",
      "clipboard-button song-copy-button",
      `曲名をコピー: ${item.song}`
    );
    copyButton.addEventListener("click", () => {
      void copyTextToClipboard(item.song, copyStatus, `「${item.song}」をコピーしました。`);
    });
    row.append(copyButton);
    list.append(row);
  });
  status.textContent = items.length ? "" : emptyMessage;
}

function renderArtistSearchResults(results) {
  savedArtistSearchResults.replaceChildren();
  apiArtistSearchResults.replaceChildren();
  pendingArtist = null;
  artistRegistrationConfirmation.hidden = true;

  const search = artistInput.value.trim();
  const searchKey = normalizeArtist(search);
  const savedMatches = artists.filter((artist) => {
    const nameKey = normalizeArtist(artist.name);
    return nameKey === searchKey ||
      (searchKey.length >= 2 && (nameKey.includes(searchKey) || searchKey.includes(nameKey)));
  }).sort((a, b) => a.name.localeCompare(b.name));

  savedArtistSearchSection.hidden = savedMatches.length === 0;
  savedMatches.forEach((artist) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "artist-search-result";
    const name = document.createElement("span");
    name.className = "artist-search-result-name";
    name.textContent = artist.name;
    const detail = document.createElement("span");
    detail.className = "artist-search-result-details";
    detail.textContent = "登録済み";
    button.append(name, detail);
    button.addEventListener("click", () => void selectArtist(artist));
    savedArtistSearchResults.append(button);
  });

  apiArtistSearchSection.hidden = results.length === 0;
  results.forEach((artist) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "artist-search-result";
    const name = document.createElement("span");
    name.className = "artist-search-result-name";
    name.textContent = artist.name;
    const details = [artist.genre, artist.country, artist.formedYear, artist.disambiguation, artist.type]
      .filter((value) => typeof value === "string" && value.trim())
      .join(" · ");
    const detail = document.createElement("span");
    detail.className = "artist-search-result-details";
    detail.textContent = details;
    button.append(name, detail);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      pendingArtist = artist;
      apiArtistSearchResults.querySelectorAll(".artist-search-result").forEach((item) => {
        item.setAttribute("aria-pressed", "false");
      });
      button.setAttribute("aria-pressed", "true");
      artistRegistrationSelection.textContent = `${artist.name} を登録しますか？`;
      artistRegistrationConfirmation.hidden = false;
      artistSearchStatus.textContent = "候補を選択しました。内容を確認して登録してください。";
      registerArtistButton.focus();
    });
    apiArtistSearchResults.append(button);
  });
  return savedMatches.length;
}

function normalizeArtistSearchResult(artist) {
  if (!artist || typeof artist !== "object") return null;
  if (
    typeof artist.name !== "string" ||
    !artist.name.trim() ||
    typeof artist.mbid !== "string" ||
    !artist.mbid.trim()
  ) {
    return null;
  }
  return {
    name: artist.name.trim(),
    mbid: artist.mbid.trim(),
    genre: typeof artist.genre === "string" ? artist.genre.trim() : "",
    country: typeof artist.country === "string" ? artist.country.trim() : "",
    formedYear: typeof artist.formedYear === "string" ? artist.formedYear.trim() : "",
    disambiguation: typeof artist.disambiguation === "string" ? artist.disambiguation.trim() : "",
    type: typeof artist.type === "string" ? artist.type.trim() : ""
  };
}

async function fetchArtistSearchResults(search) {
  const url = new URL(artistApiEndpoint);
  url.searchParams.set("search", search);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`setlist.fm検索に失敗しました（HTTP ${response.status}）。`);
  const data = await response.json();
  if (!data || typeof data !== "object" || !Array.isArray(data.artists)) {
    throw new Error("setlist.fm検索結果の形式が正しくありません。");
  }
  return data.artists.map(normalizeArtistSearchResult).filter(Boolean);
}

async function searchArtists(query) {
  const requestId = ++artistSearchRequestId;
  const search = query.trim();
  if (search.length < 2) {
    pendingArtist = null;
    savedArtistSearchResults.replaceChildren();
    apiArtistSearchResults.replaceChildren();
    savedArtistSearchSection.hidden = true;
    apiArtistSearchSection.hidden = true;
    artistRegistrationConfirmation.hidden = true;
    artistSearchStatus.textContent = "2文字以上入力してください。";
    artistInput.focus();
    return;
  }
  savedArtistSearchResults.replaceChildren();
  apiArtistSearchResults.replaceChildren();
  savedArtistSearchSection.hidden = true;
  apiArtistSearchSection.hidden = true;
  artistRegistrationConfirmation.hidden = true;
  pendingArtist = null;
  artistSearchStatus.textContent = "setlist.fmを検索中...";
  try {
    const results = await fetchArtistSearchResults(search);
    if (requestId !== artistSearchRequestId) return;
    const savedMatchCount = renderArtistSearchResults(results);
    artistSearchStatus.textContent = results.length
      ? "候補を選択し、確認画面で登録してください。"
      : savedMatchCount
        ? "登録済みアーティストが一致しました。選択すると曲一覧を開きます。"
        : "アーティストが見つかりませんでした。";
  } catch (error) {
    if (requestId !== artistSearchRequestId) return;
    console.error("setlist.fm artist search failed.", error);
    artistSearchStatus.textContent = "アーティストを検索できませんでした。通信状態をご確認ください。";
  }
}

async function addArtistToCollection(artist) {
  if (!(await storageReady)) return;
  const existing = artists.find((item) => item.mbid === artist.mbid);
  if (existing) {
    pendingArtist = null;
    artistRegistrationConfirmation.hidden = true;
    artistSearchStatus.textContent = `${existing.name}はすでに登録されています。`;
    return;
  }
  const name = artist.name.trim();
  const existingName = artists.find((item) => item.artistKey === normalizeArtist(name));
  if (existingName) {
    if (existingName.mbid) {
      pendingArtist = null;
      artistRegistrationConfirmation.hidden = true;
      artistSearchStatus.textContent = `「${name}」は同じ名前ですでに登録されています。`;
      return;
    }
    const updatedArtist = { ...existingName, name, mbid: artist.mbid };
    try {
      await saveRecords([updatedArtist], []);
      artists = artists.map((item) => (
        item.artistKey === existingName.artistKey ? updatedArtist : item
      ));
      renderArtists();
      pendingArtist = null;
      artistRegistrationConfirmation.hidden = true;
      artistSearchStatus.textContent = `${name}のMBIDを登録しました。`;
    } catch (error) {
      console.error("The artist MBID could not be saved to IndexedDB.", error);
      artistSearchStatus.textContent = "アーティスト情報を保存できませんでした。空き容量をご確認ください。";
    }
    return;
  }
  const record = {
    artistKey: normalizeArtist(name),
    name,
    mbid: artist.mbid
  };
  if (artists.some((item) => item.artistKey === record.artistKey)) {
    artistSearchStatus.textContent = `「${record.name}」は同じ名前ですでに登録されています。`;
    return;
  }
  try {
    await saveRecords([record], []);
    artists.push(record);
    renderArtists();
    pendingArtist = null;
    artistRegistrationConfirmation.hidden = true;
    artistSearchStatus.textContent = `${record.name}を登録済みアーティストに追加しました。`;
  } catch (error) {
    console.error("The selected artist could not be saved to IndexedDB.", error);
    artistSearchStatus.textContent = "アーティストを保存できませんでした。空き容量をご確認ください。";
  }
}

async function selectArtist(record) {
  if (!(await storageReady)) return;
  if (!record.mbid) {
    const requestId = ++setlistRequestId;
    renderTracksForSelection(record);
    artistInfoPanel.hidden = false;
    setRecommendationTab("setlist");
    setlistRankingList.replaceChildren();
    popularSongsList.replaceChildren();
    popularSongsStatus.textContent = "";
    setlistCopyStatus.textContent = "";
    popularSongsCopyStatus.textContent = "";
    setlistStatus.textContent = "このアーティストのIDを検索中...";
    try {
      const results = await fetchArtistSearchResults(record.name);
      const exactMatches = results.filter((artist) => (
        normalizeArtist(artist.name) === record.artistKey
      ));
      if (exactMatches.length !== 1) {
        throw new Error(exactMatches.length
          ? "同じ名前の候補が複数あります。検索結果から正しいアーティストを登録してください。"
          : "一致するアーティストが見つかりません。検索結果から登録してください。");
      }
      const updatedArtist = { ...record, mbid: exactMatches[0].mbid };
      await saveRecords([updatedArtist], []);
      artists = artists.map((artist) => (
        artist.artistKey === record.artistKey ? updatedArtist : artist
      ));
      renderArtists();
      if (requestId === setlistRequestId) void loadSetlist(updatedArtist.mbid);
    } catch (error) {
      if (requestId !== setlistRequestId) return;
      console.error("The setlist.fm MBID for the saved artist could not be resolved.", error);
      setlistStatus.textContent = error.message || "アーティストのMBIDを取得できませんでした。";
    }
    return;
  }
  renderTracksForSelection(record);
  void loadSetlist(record.mbid);
}

function renderTracksForSelection(record) {
  activeArtist = record.name;
  artistInput.value = record.name;
  renderArtists();
  renderTracks();
  showView("songs-view");
}

artistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void searchArtists(artistInput.value);
});

registerArtistButton.addEventListener("click", () => {
  if (!pendingArtist) return;
  void addArtistToCollection(pendingArtist);
});

document.querySelectorAll(".artist-chip:not(.saved-artist-chip)").forEach((button) => {
  button.addEventListener("click", () => {
    artistInput.value = button.dataset.artist;
    void searchArtists(button.dataset.artist);
  });
});

trackPasteButton.addEventListener("click", () => {
  void pasteIntoField(trackInput, trackClipboardStatus, "曲名", true);
});

addTrackForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (savingTrack) return;
  savingTrack = true;
  try {
    if (!(await storageReady)) {
      trackInput.setCustomValidity("保存機能を利用できません。ブラウザの設定をご確認ください。");
      trackInput.reportValidity();
      trackInput.setCustomValidity("");
      return;
    }
    const title = trackInput.value.trim();
    if (!title || !activeArtist) return;
    if (getTracks(activeArtist).some((track) => normalizeTitle(track) === normalizeTitle(title))) {
      trackInput.setCustomValidity("この曲はすでにリストにあります。");
      trackInput.reportValidity();
      trackInput.setCustomValidity("");
      return;
    }
    const artist = ensureArtist(activeArtist);
    const song = makeSong(artist.name, title, "", "");
    await saveRecords([artist], [song]);
    songs.push(song);
    renderArtists();
    trackInput.value = "";
    renderTracks();
    const addedTrack = Array.from(trackList.querySelectorAll(".track-item"))
      .find((button) => button.querySelector(".track-name").textContent === title);
    if (addedTrack) selectTrack(addedTrack, title);
  } catch (error) {
    console.error("The track could not be saved to IndexedDB.", error);
    trackInput.setCustomValidity("保存できませんでした。ブラウザの空き容量をご確認ください。");
    trackInput.reportValidity();
    trackInput.setCustomValidity("");
  } finally {
    savingTrack = false;
  }
});

songNotesForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (savingNotes || !selectedSong) return;
  savingNotes = true;
  try {
    if (!(await storageReady)) throw new Error("保存機能を利用できません。ブラウザの設定をご確認ください。");
    const artist = ensureArtist(selectedSong.artist);
    const song = makeSong(
      artist.name,
      selectedSong.title,
      lyricsInput.value,
      translationInput.value
    );
    await saveRecords([artist], [song]);
    const existingIndex = songs.findIndex((item) => item.id === song.id);
    if (existingIndex < 0) songs.push(song);
    else songs[existingIndex] = song;
    updateNoteField(lyricsNoteField, song.lyrics, false);
    updateNoteField(translationNoteField, song.translation, false);
    updateNotesSaveButton();
    notesStatus.textContent = "歌詞と和訳をこの端末に保存しました。";
    storageStatus.textContent = "アーティスト・曲・歌詞はこの端末に保存されます。";
    renderArtists();
    if (pendingServiceWorkerReload) window.location.reload();
  } catch (error) {
    console.error("Lyrics and translation could not be saved.", error);
    notesStatus.textContent = "保存できませんでした。ブラウザの空き容量や設定をご確認ください。";
  } finally {
    savingNotes = false;
  }
});

function hasUnsavedNoteChanges() {
  const activeElement = document.activeElement;
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) return true;
  if (!selectedSong) return false;
  const savedSong = findSong(selectedSong.artist, selectedSong.title);
  const savedLyrics = savedSong && typeof savedSong.lyrics === "string" ? savedSong.lyrics : "";
  const savedTranslation = savedSong && typeof savedSong.translation === "string" ? savedSong.translation : "";
  return lyricsInput.value !== savedLyrics || translationInput.value !== savedTranslation;
}

if ("serviceWorker" in navigator) {
  if (!window.isSecureContext) {
    offlineLabel.classList.add("is-error");
    offlineStatusText.textContent = "PCなしで使うにはHTTPSが必要です";
  } else {
    const hadServiceWorkerController = Boolean(navigator.serviceWorker.controller);
    if (hadServiceWorkerController) {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (refreshingForServiceWorkerUpdate) return;
        if (hasUnsavedNoteChanges()) {
          pendingServiceWorkerReload = true;
          offlineStatusText.textContent = "歌詞・和訳を保存するとアプリが更新されます";
          return;
        }
        refreshingForServiceWorkerUpdate = true;
        window.location.reload();
      });
    }

    offlineStatusText.textContent = "端末内保存を準備中...";
    window.addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("./sw.js", {
          updateViaCache: "none"
        });
        if (navigator.onLine) {
          try {
            await registration.update();
          } catch (error) {
            console.warn("A service worker update check failed.", error);
          }
        }
        await navigator.serviceWorker.ready;
        offlineStatusText.textContent = "端末保存OK（PC接続不要）";
      } catch (error) {
        console.error("Offline support could not be enabled.", error);
        offlineLabel.classList.add("is-error");
        offlineStatusText.textContent = "端末内保存の準備に失敗しました";
      }
    });
  }
} else {
  offlineLabel.classList.add("is-error");
  offlineStatusText.textContent = "このブラウザは端末内保存に対応していません";
}
