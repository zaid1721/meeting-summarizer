/* =========================================================
   MEETING INTELLIGENCE
   Frontend application logic

   Backend contract:
   POST http://127.0.0.1:8000/summarize

   Request:
   multipart/form-data
   field: file

   Response:
   {
     transcript: string,
     summary: string,
     action_items: string
   }

   No backend changes are required.
========================================================= */


/* =========================================================
   CONFIGURATION
========================================================= */

const API_URL = "http://127.0.0.1:8000/summarize";

const DB_NAME = "meeting-intelligence-db";
const DB_VERSION = 1;
const STORE_NAME = "meetings";


/* =========================================================
   DOM REFERENCES
========================================================= */

const dashboardView = document.getElementById("dashboardView");
const historyView = document.getElementById("historyView");

const dashboardNavBtn = document.getElementById("dashboardNavBtn");
const historyNavBtn = document.getElementById("historyNavBtn");

const mobileDashboardBtn = document.getElementById("mobileDashboardBtn");
const mobileHistoryBtn = document.getElementById("mobileHistoryBtn");

const historyBackBtn = document.getElementById("historyBackBtn");

const audioInput = document.getElementById("audioInput");
const dropZone = document.getElementById("dropZone");

const selectedFileCard = document.getElementById("selectedFileCard");
const fileName = document.getElementById("fileName");
const fileMeta = document.getElementById("fileMeta");
const removeFileBtn = document.getElementById("removeFileBtn");

const summarizeBtn = document.getElementById("summarizeBtn");
const summarizeBtnText = document.getElementById("summarizeBtnText");

const progressPanel = document.getElementById("progressPanel");
const progressTitle = document.getElementById("progressTitle");
const progressSubtitle = document.getElementById("progressSubtitle");
const progressPercentage = document.getElementById("progressPercentage");
const progressBar = document.getElementById("progressBar");
const processingNote = document.getElementById("processingNote");

const errorPanel = document.getElementById("errorPanel");
const errorTitle = document.getElementById("errorTitle");
const errorMessage = document.getElementById("errorMessage");
const retryBtn = document.getElementById("retryBtn");

const resultsSection = document.getElementById("resultsSection");

const resultFileName = document.getElementById("resultFileName");

const summaryOutput = document.getElementById("summaryOutput");
const decisionsOutput = document.getElementById("decisionsOutput");
const actionItemsOutput = document.getElementById("actionItemsOutput");
const transcriptOutput = document.getElementById("transcriptOutput");

const transcriptToggleBtn = document.getElementById(
  "transcriptToggleBtn"
);

const currentAudioCard = document.getElementById("currentAudioCard");
const currentAudioPlayer = document.getElementById(
  "currentAudioPlayer"
);
const currentAudioDownload = document.getElementById(
  "currentAudioDownload"
);
const currentAudioName = document.getElementById("currentAudioName");

const meetingsProcessedMetric = document.getElementById(
  "meetingsProcessedMetric"
);

const latestActivityMetric = document.getElementById(
  "latestActivityMetric"
);

const historyCountBadge = document.getElementById(
  "historyCountBadge"
);

const historyTotal = document.getElementById("historyTotal");
const historyPlural = document.getElementById("historyPlural");

const emptyHistory = document.getElementById("emptyHistory");
const emptyHistoryCta = document.getElementById("emptyHistoryCta");

const historyLayout = document.getElementById("historyLayout");
const historyList = document.getElementById("historyList");
const historyDetail = document.getElementById("historyDetail");

const clearHistoryBtn = document.getElementById(
  "clearHistoryBtn"
);

const confirmationModal = document.getElementById(
  "confirmationModal"
);

const modalCancelBtn = document.getElementById(
  "modalCancelBtn"
);

const modalConfirmBtn = document.getElementById(
  "modalConfirmBtn"
);

const toast = document.getElementById("toast");
const toastTitle = document.getElementById("toastTitle");
const toastMessage = document.getElementById("toastMessage");


/* =========================================================
   APPLICATION STATE
========================================================= */

let selectedFile = null;

let lastProcessedFile = null;

let currentAudioObjectUrl = null;

let currentHistoryAudioUrl = null;

let historyMeetings = [];

let selectedHistoryId = null;

let toastTimer = null;

let activeRequest = false;


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", async () => {
  setupNavigation();
  setupFileSelection();
  setupDragAndDrop();
  setupProcessing();
  setupTranscriptToggle();
  setupHistoryActions();
  setupKeyboardInteractions();

  await refreshHistory();

  clearCurrentResults();
});


/* =========================================================
   NAVIGATION
========================================================= */

function setupNavigation() {
  dashboardNavBtn.addEventListener("click", showDashboard);
  historyNavBtn.addEventListener("click", showHistory);

  mobileDashboardBtn.addEventListener("click", showDashboard);
  mobileHistoryBtn.addEventListener("click", showHistory);

  historyBackBtn.addEventListener("click", showDashboard);

  emptyHistoryCta.addEventListener("click", () => {
    showDashboard();

    window.setTimeout(() => {
      dropZone.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 100);
  });
}


function showDashboard() {
  dashboardView.classList.add("active-view");
  historyView.classList.remove("active-view");

  dashboardNavBtn.classList.add("active");
  historyNavBtn.classList.remove("active");

  mobileDashboardBtn.classList.add("active");
  mobileHistoryBtn.classList.remove("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


async function showHistory() {
  dashboardView.classList.remove("active-view");
  historyView.classList.add("active-view");

  dashboardNavBtn.classList.remove("active");
  historyNavBtn.classList.add("active");

  mobileDashboardBtn.classList.remove("active");
  mobileHistoryBtn.classList.add("active");

  await refreshHistory();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =========================================================
   FILE SELECTION
========================================================= */

function setupFileSelection() {
  audioInput.addEventListener("change", () => {
    const file = audioInput.files && audioInput.files[0];

    if (file) {
      handleSelectedFile(file);
    }
  });

  removeFileBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    resetSelectedFile();
  });
}


function handleSelectedFile(file) {
  if (!isAudioFile(file)) {
    showError(
      "Unsupported file",
      "Please choose an audio recording such as MP3, WAV, M4A, or OGG."
    );

    resetSelectedFile();

    return;
  }

  selectedFile = file;

  hideError();

  selectedFileCard.classList.remove("hidden");

  fileName.textContent = file.name;

  fileMeta.textContent =
    `${formatBytes(file.size)} · ${getFileExtension(file.name).toUpperCase()}`;

  summarizeBtn.disabled = false;

  summarizeBtnText.textContent = "Summarize Meeting";
}


function resetSelectedFile() {
  selectedFile = null;

  audioInput.value = "";

  selectedFileCard.classList.add("hidden");

  fileName.textContent = "No file selected";

  fileMeta.textContent = "Select an audio file to continue";

  summarizeBtn.disabled = true;

  summarizeBtnText.textContent = "Summarize Meeting";

  hideError();
}


function isAudioFile(file) {
  if (!file) {
    return false;
  }

  if (file.type && file.type.startsWith("audio/")) {
    return true;
  }

  const extension = getFileExtension(file.name);

  return [
    "mp3",
    "wav",
    "m4a",
    "ogg",
    "webm",
    "aac",
    "flac",
    "mpeg",
    "mp4"
  ].includes(extension);
}


function getFileExtension(filename) {
  if (!filename || !filename.includes(".")) {
    return "";
  }

  return filename
    .split(".")
    .pop()
    .toLowerCase();
}


/* =========================================================
   DRAG AND DROP
========================================================= */

function setupDragAndDrop() {
  const preventDefaults = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  [
    "dragenter",
    "dragover",
    "dragleave",
    "drop"
  ].forEach((eventName) => {
    dropZone.addEventListener(eventName, preventDefaults);
  });

  [
    "dragenter",
    "dragover"
  ].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.add("dragover");
    });
  });

  [
    "dragleave",
    "drop"
  ].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.remove("dragover");
    });
  });

  dropZone.addEventListener("drop", (event) => {
    const files = event.dataTransfer.files;

    if (!files || !files.length) {
      return;
    }

    handleSelectedFile(files[0]);
  });

  dropZone.addEventListener("click", (event) => {
    if (
      event.target.closest(".browse-link") ||
      event.target.closest("input")
    ) {
      return;
    }

    audioInput.click();
  });
}


/* =========================================================
   KEYBOARD ACCESS TO DROP ZONE
========================================================= */

function setupKeyboardInteractions() {
  dropZone.addEventListener("keydown", (event) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();

      audioInput.click();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !confirmationModal.classList.contains("hidden")
    ) {
      closeConfirmationModal();
    }
  });
}


/* =========================================================
   PROCESSING
========================================================= */

function setupProcessing() {
  summarizeBtn.addEventListener(
    "click",
    processMeeting
  );

  retryBtn.addEventListener("click", () => {
    if (selectedFile) {
      processMeeting();
    } else {
      hideError();
      audioInput.click();
    }
  });
}


async function processMeeting() {
  if (activeRequest) {
    return;
  }

  if (!selectedFile) {
    showError(
      "No audio file selected",
      "Choose a meeting recording before starting the summarization."
    );

    return;
  }

  activeRequest = true;

  lastProcessedFile = selectedFile;

  clearCurrentResults();
  hideError();

  setProcessingUI(true);

  try {
    const data = await uploadMeeting(selectedFile);

    const parsedResult = parseMeetingResponse(data);

    displayMeetingResults(
      parsedResult,
      selectedFile
    );

    const meetingRecord = createMeetingRecord(
      parsedResult,
      selectedFile
    );

    const saveResult = await saveMeeting(
      meetingRecord
    );

    if (saveResult.audioStored === false) {
      showToast(
        "Meeting saved",
        "The report was saved, but browser storage could not retain the audio file."
      );
    } else {
      showToast(
        "Meeting processed",
        "The meeting has been added to your history."
      );
    }

    await refreshHistory();

    setTimeout(() => {
      resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);

  } catch (error) {
    console.error(error);

    showError(
      getFriendlyErrorTitle(error),
      getFriendlyErrorMessage(error)
    );

  } finally {
    activeRequest = false;

    setProcessingUI(false);
  }
}


/* =========================================================
   XHR UPLOAD
========================================================= */

function uploadMeeting(file) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    const formData = new FormData();

    formData.append("file", file);

    xhr.open(
      "POST",
      API_URL,
      true
    );

    xhr.responseType = "json";

    xhr.timeout = 20 * 60 * 1000;

    xhr.upload.addEventListener(
      "progress",
      (event) => {
        if (!event.lengthComputable) {
          setUploadProgress(0);

          return;
        }

        const percentage = Math.round(
          (event.loaded / event.total) * 100
        );

        setUploadProgress(percentage);
      }
    );

    xhr.upload.addEventListener(
      "load",
      () => {
        setUploadProgress(100);

        setProcessingStage();
      }
    );

    xhr.addEventListener(
      "load",
      () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const responseData = xhr.response;

          if (!responseData) {
            reject(
              new Error(
                "The server returned an empty response."
              )
            );

            return;
          }

          resolve(responseData);

          return;
        }

        let serverMessage =
          "The meeting processing service returned an error.";

        if (
          xhr.response &&
          typeof xhr.response === "object"
        ) {
          serverMessage =
            xhr.response.detail ||
            xhr.response.message ||
            serverMessage;
        }

        const error = new Error(serverMessage);

        error.status = xhr.status;

        reject(error);
      }
    );

    xhr.addEventListener(
      "error",
      () => {
        reject(
          new Error(
            "Unable to connect to the meeting processing service."
          )
        );
      }
    );

    xhr.addEventListener(
      "abort",
      () => {
        reject(
          new Error(
            "The upload was cancelled."
          )
        );
      }
    );

    xhr.addEventListener(
      "timeout",
      () => {
        reject(
          new Error(
            "The meeting took too long to process. Please try a shorter recording or try again."
          )
        );
      }
    );

    xhr.send(formData);
  });
}


/* =========================================================
   PROCESSING UI
========================================================= */

function setProcessingUI(isProcessing) {
  if (isProcessing) {
    summarizeBtn.disabled = true;

    summarizeBtnText.textContent =
      "Processing...";

    selectedFileCard.classList.remove("hidden");

    progressPanel.classList.remove("hidden");

    progressPanel.classList.remove("processing");

    progressTitle.textContent =
      "Uploading recording";

    progressSubtitle.textContent =
      "Transferring your audio to the meeting processing service...";

    progressPercentage.textContent =
      "0%";

    progressBar.style.width =
      "0%";

    processingNote.textContent =
      "Upload progress is shown while the audio is being transferred.";

    return;
  }

  progressPanel.classList.add("hidden");

  progressPanel.classList.remove("processing");

  if (selectedFile) {
    summarizeBtn.disabled = false;

    summarizeBtnText.textContent =
      "Summarize Meeting";
  } else {
    summarizeBtn.disabled = true;
  }
}


function setUploadProgress(percentage) {
  const safePercentage =
    Math.max(
      0,
      Math.min(100, percentage)
    );

  progressTitle.textContent =
    safePercentage >= 100
      ? "Upload complete"
      : "Uploading recording";

  progressSubtitle.textContent =
    safePercentage >= 100
      ? "Starting transcription and summarization..."
      : "Transferring your audio to the meeting processing service...";

  progressPercentage.textContent =
    `${safePercentage}%`;

  progressBar.style.width =
    `${safePercentage}%`;

  processingNote.textContent =
    safePercentage >= 100
      ? "The backend does not expose separate transcription or summarization progress, so processing is shown as an indeterminate stage."
      : "Upload progress reflects the actual browser-to-backend transfer.";
}


function setProcessingStage() {
  progressPanel.classList.add("processing");

  progressTitle.textContent =
    "Transcribing & summarizing";

  progressSubtitle.textContent =
    "The meeting is being processed. This may take a moment.";

  progressPercentage.textContent =
    "Processing";

  processingNote.textContent =
    "Transcription and summarization run together on the existing backend endpoint.";
}


/* =========================================================
   RESPONSE PARSING
========================================================= */

function parseMeetingResponse(data) {
  const transcript =
    typeof data.transcript === "string"
      ? data.transcript.trim()
      : "";

  const rawSummary =
    typeof data.summary === "string"
      ? data.summary.trim()
      : "";

  const backendActionItems =
    typeof data.action_items === "string"
      ? data.action_items.trim()
      : "";

  const sections =
    parseSummarySections(rawSummary);

  const actionItems =
    sections.actionItems ||
    backendActionItems ||
    "";

  const summary =
    sections.summary ||
    "";

  const decisions =
    sections.decisions ||
    "";

  return {
    transcript,
    rawSummary,
    summary,
    decisions,
    actionItems
  };
}


/**
 * The backend currently returns the full Gemini response
 * as "summary". This parser tries to separate the sections
 * based on headings without fabricating missing content.
 *
 * Gemini's headings can vary quite a bit in formatting, e.g.:
 *   ### 1. Summary
 *   ### **1. Summary**
 *   ## Summary
 *   ### **Key Decisions**:
 * The bold markdown (** or __) around the heading text, and/or
 * the leading numbering, must be stripped before the heading
 * label is classified - otherwise headings like "**1. Summary**"
 * are not recognized at all and the whole response collapses
 * into the summary field.
 */
function parseSummarySections(rawText) {
  if (!rawText) {
    return {
      summary: "",
      decisions: "",
      actionItems: ""
    };
  }

  const normalized =
    rawText
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .trim();

  /*
   * Matches any Markdown heading line (levels 1-6). The heading
   * text itself (group 2) is classified separately below, after
   * emphasis markers and numbering have been stripped from it.
   * This is intentionally permissive so that formatting such as
   * bold ("**Summary**") or numbering ("1. Summary") doesn't
   * prevent the line from being recognized as a heading in the
   * first place.
   */
  const headingLinePattern =
    /^[ \t]{0,3}(#{1,6})[ \t]*(.+?)[ \t]*$/gim;

  const matches = [];

  let match;

  while (
    (match = headingLinePattern.exec(normalized)) !== null
  ) {
    const classification =
      classifyHeadingLabel(match[2]);

    if (classification) {
      matches.push({
        index: match.index,
        end: headingLinePattern.lastIndex,
        heading: classification
      });
    }
  }

  if (!matches.length) {
    return {
      summary: normalized,
      decisions: "",
      actionItems: ""
    };
  }

  const sections = {
    summary: "",
    decisions: "",
    actionItems: ""
  };

  matches.forEach((currentMatch, index) => {
    const contentStart =
      currentMatch.end;

    const contentEnd =
      index + 1 < matches.length
        ? matches[index + 1].index
        : normalized.length;

    const content =
      normalized
        .slice(contentStart, contentEnd)
        .trim();

    if (
      currentMatch.heading === "summary"
    ) {
      sections.summary = content;
    }

    if (
      currentMatch.heading === "decisions"
    ) {
      sections.decisions = content;
    }

    if (
      currentMatch.heading === "actionItems"
    ) {
      sections.actionItems = content;
    }
  });

  /*
   * If a heading was found but no dedicated summary heading
   * exists, use the content before the first recognized
   * heading as the summary.
   */
  if (
    !sections.summary &&
    matches.length > 0 &&
    matches[0].index > 0
  ) {
    const beforeFirstHeading =
      normalized
        .slice(0, matches[0].index)
        .trim();

    if (beforeFirstHeading) {
      sections.summary = beforeFirstHeading;
    }
  }

  return sections;
}


/**
 * Normalizes a raw heading line's label text (the part after the
 * "#" markers) and classifies it as "summary", "decisions",
 * "actionItems", or null if it isn't a heading this parser cares
 * about.
 *
 * Normalization steps:
 *   1. Strip bold/italic Markdown emphasis (**, __, *, _).
 *   2. Strip a leading number such as "1." or "2)".
 *   3. Strip a trailing colon.
 *   4. Lowercase + collapse whitespace for matching.
 */
function classifyHeadingLabel(rawLabel) {
  if (!rawLabel) {
    return null;
  }

  let label = rawLabel.trim();

  // Remove bold/italic emphasis markers wrapping the heading.
  label = label.replace(/\*\*/g, "");
  label = label.replace(/__/g, "");
  label = label.replace(/^\*+|\*+$/g, "");
  label = label.replace(/^_+|_+$/g, "");

  label = label.trim();

  // Remove a leading section number, e.g. "1." / "2)" / "3 -".
  label = label.replace(/^\d+\s*[.):-]\s*/, "");

  // Remove a trailing colon (and any space before it).
  label = label.replace(/\s*:\s*$/, "");

  label = label
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  if (/^summary$/.test(label)) {
    return "summary";
  }

  if (/^key\s+decisions?$/.test(label) || /^decisions?$/.test(label)) {
    return "decisions";
  }

  if (
    /^action\s+items?$/.test(label) ||
    /^tasks?\s+to\s+complete$/.test(label)
  ) {
    return "actionItems";
  }

  return null;
}


/* =========================================================
   DISPLAY RESULTS
========================================================= */

function displayMeetingResults(
  parsedResult,
  file
) {
  resultsSection.classList.remove("hidden");

  resultFileName.textContent =
    file.name;

  renderTextContent(
    summaryOutput,
    parsedResult.summary ||
      parsedResult.rawSummary ||
      "",
    "No summary was returned by the backend."
  );

  renderStructuredContent(
    decisionsOutput,
    parsedResult.decisions,
    "No separate key decisions were returned by the backend."
  );

  renderStructuredContent(
    actionItemsOutput,
    parsedResult.actionItems,
    "No action items were returned by the backend."
  );

  transcriptOutput.textContent =
    parsedResult.transcript ||
    "No transcript was returned by the backend.";

  transcriptOutput.classList.add(
    "collapsed"
  );

  transcriptToggleBtn.setAttribute(
    "aria-expanded",
    "false"
  );

  transcriptToggleBtn.querySelector(
    "span"
  ).textContent =
    "Show transcript";

  setupCurrentAudio(file);
}


/* =========================================================
   RESULT RENDERING
========================================================= */

function renderTextContent(
  element,
  text,
  fallback
) {
  element.innerHTML = "";

  if (!text) {
    const empty = document.createElement("div");

    empty.className =
      "empty-content";

    empty.textContent =
      fallback;

    element.appendChild(empty);

    return;
  }

  const blocks =
    text
      .split(/\n\s*\n/)
      .map(
        (block) => block.trim()
      )
      .filter(Boolean);

  if (!blocks.length) {
    element.textContent = text;

    return;
  }

  blocks.forEach((block) => {
    const paragraph =
      document.createElement("p");

    paragraph.textContent =
      block;

    element.appendChild(
      paragraph
    );
  });
}


function renderStructuredContent(
  element,
  text,
  fallback
) {
  element.innerHTML = "";

  if (!text) {
    const empty = document.createElement("div");

    empty.className =
      "empty-content";

    empty.textContent =
      fallback;

    element.appendChild(empty);

    return;
  }

  const items =
    extractListItems(text);

  if (items.length) {
    const list =
      document.createElement("ul");

    items.forEach((item) => {
      const listItem =
        document.createElement("li");

      listItem.textContent =
        item;

      list.appendChild(
        listItem
      );
    });

    element.appendChild(list);

    return;
  }

  renderTextContent(
    element,
    text,
    fallback
  );
}


function extractListItems(text) {
  const lines =
    text
      .split("\n")
      .map(
        (line) => line.trim()
      )
      .filter(Boolean);

  const bulletLines =
    lines.filter((line) => {
      return /^[-*•]\s+/.test(line) ||
        /^\d+[.)]\s+/.test(line);
    });

  if (!bulletLines.length) {
    return [];
  }

  return bulletLines.map((line) => {
    return line
      .replace(/^[-*•]\s+/, "")
      .replace(/^\d+[.)]\s+/, "")
      .trim();
  });
}


/* =========================================================
   TRANSCRIPT
========================================================= */

function setupTranscriptToggle() {
  transcriptToggleBtn.addEventListener(
    "click",
    () => {
      const isCollapsed =
        transcriptOutput.classList.contains(
          "collapsed"
        );

      if (isCollapsed) {
        transcriptOutput.classList.remove(
          "collapsed"
        );

        transcriptToggleBtn.setAttribute(
          "aria-expanded",
          "true"
        );

        transcriptToggleBtn.querySelector(
          "span"
        ).textContent =
          "Hide transcript";

      } else {
        transcriptOutput.classList.add(
          "collapsed"
        );

        transcriptToggleBtn.setAttribute(
          "aria-expanded",
          "false"
        );

        transcriptToggleBtn.querySelector(
          "span"
        ).textContent =
          "Show transcript";
      }
    }
  );
}


/* =========================================================
   CURRENT AUDIO
========================================================= */

function setupCurrentAudio(file) {
  if (
    currentAudioObjectUrl
  ) {
    URL.revokeObjectURL(
      currentAudioObjectUrl
    );

    currentAudioObjectUrl = null;
  }

  if (!file) {
    currentAudioCard.classList.add(
      "hidden"
    );

    return;
  }

  currentAudioObjectUrl =
    URL.createObjectURL(file);

  currentAudioPlayer.src =
    currentAudioObjectUrl;

  currentAudioDownload.href =
    currentAudioObjectUrl;

  currentAudioDownload.download =
    file.name;

  currentAudioName.textContent =
    file.name;

  currentAudioCard.classList.remove(
    "hidden"
  );
}


/* =========================================================
   INDEXEDDB
========================================================= */

function openDatabase() {
  return new Promise(
    (resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(
          new Error(
            "IndexedDB is not supported by this browser."
          )
        );

        return;
      }

      const request =
        indexedDB.open(
          DB_NAME,
          DB_VERSION
        );

      request.onupgradeneeded =
        (event) => {
          const db =
            event.target.result;

          if (
            !db.objectStoreNames.contains(
              STORE_NAME
            )
          ) {
            const store =
              db.createObjectStore(
                STORE_NAME,
                {
                  keyPath: "id"
                }
              );

            store.createIndex(
              "createdAt",
              "createdAt",
              {
                unique: false
              }
            );
          }
        };

      request.onsuccess =
        () => {
          resolve(
            request.result
          );
        };

      request.onerror =
        () => {
          reject(
            request.error ||
              new Error(
                "Could not open local meeting storage."
              )
          );
        };
    }
  );
}


function saveRecordToDatabase(
  record
) {
  return new Promise(
    async (resolve, reject) => {
      let db;

      try {
        db =
          await openDatabase();

        const transaction =
          db.transaction(
            STORE_NAME,
            "readwrite"
          );

        const store =
          transaction.objectStore(
            STORE_NAME
          );

        store.put(record);

        transaction.oncomplete =
          () => {
            db.close();

            resolve();
          };

        transaction.onerror =
          () => {
            db.close();

            reject(
              transaction.error ||
                new Error(
                  "Could not save meeting."
                )
            );
          };
      } catch (error) {
        if (db) {
          db.close();
        }

        reject(error);
      }
    }
  );
}


function getAllMeetings() {
  return new Promise(
    async (resolve, reject) => {
      let db;

      try {
        db =
          await openDatabase();

        const transaction =
          db.transaction(
            STORE_NAME,
            "readonly"
          );

        const store =
          transaction.objectStore(
            STORE_NAME
          );

        const request =
          store.getAll();

        request.onsuccess =
          () => {
            db.close();

            const meetings =
              Array.isArray(
                request.result
              )
                ? request.result
                : [];

            meetings.sort(
              (a, b) =>
                new Date(b.createdAt) -
                new Date(a.createdAt)
            );

            resolve(meetings);
          };

        request.onerror =
          () => {
            db.close();

            reject(
              request.error ||
                new Error(
                  "Could not load meeting history."
                )
            );
          };
      } catch (error) {
        if (db) {
          db.close();
        }

        reject(error);
      }
    }
  );
}


function deleteMeetingFromDatabase(
  id
) {
  return new Promise(
    async (resolve, reject) => {
      let db;

      try {
        db =
          await openDatabase();

        const transaction =
          db.transaction(
            STORE_NAME,
            "readwrite"
          );

        const store =
          transaction.objectStore(
            STORE_NAME
          );

        store.delete(id);

        transaction.oncomplete =
          () => {
            db.close();

            resolve();
          };

        transaction.onerror =
          () => {
            db.close();

            reject(
              transaction.error ||
                new Error(
                  "Could not delete meeting."
                )
            );
          };
      } catch (error) {
        if (db) {
          db.close();
        }

        reject(error);
      }
    }
  );
}


function clearMeetingDatabase() {
  return new Promise(
    async (resolve, reject) => {
      let db;

      try {
        db =
          await openDatabase();

        const transaction =
          db.transaction(
            STORE_NAME,
            "readwrite"
          );

        const store =
          transaction.objectStore(
            STORE_NAME
          );

        store.clear();

        transaction.oncomplete =
          () => {
            db.close();

            resolve();
          };

        transaction.onerror =
          () => {
            db.close();

            reject(
              transaction.error ||
                new Error(
                  "Could not clear meeting history."
                )
            );
          };
      } catch (error) {
        if (db) {
          db.close();
        }

        reject(error);
      }
    }
  );
}


/* =========================================================
   MEETING RECORD
========================================================= */

function createMeetingRecord(
  parsedResult,
  file
) {
  return {
    id:
      `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`,

    createdAt:
      new Date().toISOString(),

    fileName:
      file.name,

    fileType:
      file.type || "audio/*",

    fileSize:
      file.size,

    transcript:
      parsedResult.transcript,

    rawSummary:
      parsedResult.rawSummary,

    summary:
      parsedResult.summary,

    decisions:
      parsedResult.decisions,

    actionItems:
      parsedResult.actionItems,

    audioBlob:
      file
  };
}


/**
 * Saving audio and saving meeting text are treated
 * separately. This means a storage quota failure for
 * a large audio file does not destroy the meeting report.
 */
async function saveMeeting(record) {
  const recordWithAudio =
    {
      ...record,
      audioStored: true
    };

  try {
    await saveRecordToDatabase(
      recordWithAudio
    );

    return {
      audioStored: true
    };

  } catch (error) {
    console.warn(
      "Full IndexedDB save failed. Retrying without audio.",
      error
    );

    const textOnlyRecord =
      {
        ...record,
        audioBlob: null,
        audioStored: false
      };

    try {
      await saveRecordToDatabase(
        textOnlyRecord
      );

      return {
        audioStored: false
      };

    } catch (secondError) {
      console.error(
        secondError
      );

      throw new Error(
        "The meeting was processed successfully, but the browser could not save it to local history."
      );
    }
  }
}


/* =========================================================
   HISTORY
========================================================= */

function setupHistoryActions() {
  clearHistoryBtn.addEventListener(
    "click",
    openConfirmationModal
  );

  modalCancelBtn.addEventListener(
    "click",
    closeConfirmationModal
  );

  modalConfirmBtn.addEventListener(
    "click",
    clearHistory
  );

  confirmationModal.addEventListener(
    "click",
    (event) => {
      if (
        event.target ===
        confirmationModal
      ) {
        closeConfirmationModal();
      }
    }
  );
}


async function refreshHistory() {
  try {
    historyMeetings =
      await getAllMeetings();

  } catch (error) {
    console.error(error);

    historyMeetings = [];

    showToast(
      "History unavailable",
      "Local browser storage could not be opened."
    );
  }

  updateHistoryMetrics();

  renderHistoryList();

  updateHistoryEmptyState();

  if (
    selectedHistoryId &&
    historyMeetings.some(
      (meeting) =>
        meeting.id ===
        selectedHistoryId
    )
  ) {
    renderHistoryDetail(
      selectedHistoryId
    );

  } else if (
    historyMeetings.length
  ) {
    selectedHistoryId =
      historyMeetings[0].id;

    renderHistoryDetail(
      selectedHistoryId
    );

  } else {
    selectedHistoryId = null;

    renderHistoryPlaceholder();
  }
}


function updateHistoryMetrics() {
  const count =
    historyMeetings.length;

  meetingsProcessedMetric.textContent =
    count;

  historyTotal.textContent =
    count;

  historyPlural.textContent =
    count === 1 ? "" : "s";

  if (count > 0) {
    historyCountBadge.textContent =
      count;

    historyCountBadge.classList.remove(
      "hidden"
    );

    clearHistoryBtn.disabled =
      false;

    const latest =
      historyMeetings[0];

    if (latest) {
      latestActivityMetric.textContent =
        formatRelativeDate(
          latest.createdAt
        );
    }

  } else {
    historyCountBadge.classList.add(
      "hidden"
    );

    clearHistoryBtn.disabled =
      true;

    latestActivityMetric.textContent =
      "Ready";
  }
}


function updateHistoryEmptyState() {
  if (!historyMeetings.length) {
    emptyHistory.classList.remove(
      "hidden"
    );

    historyLayout.classList.add(
      "hidden"
    );

    return;
  }

  emptyHistory.classList.add(
    "hidden"
  );

  historyLayout.classList.remove(
    "hidden"
  );
}


function renderHistoryList() {
  historyList.innerHTML = "";

  if (!historyMeetings.length) {
    return;
  }

  historyMeetings.forEach(
    (meeting) => {
      const button =
        document.createElement("button");

      button.type =
        "button";

      button.className =
        "history-list-item";

      if (
        meeting.id ===
        selectedHistoryId
      ) {
        button.classList.add(
          "selected"
        );
      }

      const top =
        document.createElement("div");

      top.className =
        "history-item-top";

      const date =
        document.createElement("span");

      date.className =
        "history-item-date";

      date.textContent =
        formatDate(
          meeting.createdAt
        );

      top.appendChild(date);

      if (
        meeting.audioBlob
      ) {
        const audioStatus =
          document.createElement("span");

        audioStatus.className =
          "history-audio-status";

        audioStatus.textContent =
          "Audio";

        top.appendChild(
          audioStatus
        );
      }

      const title =
        document.createElement("span");

      title.className =
        "history-item-title";

      title.textContent =
        meeting.fileName ||
        "Untitled meeting";

      const preview =
        document.createElement("span");

      preview.className =
        "history-item-preview";

      preview.textContent =
        getPreviewText(
          meeting.summary ||
          meeting.rawSummary ||
          meeting.transcript ||
          "No meeting summary available."
        );

      button.appendChild(top);
      button.appendChild(title);
      button.appendChild(preview);

      button.addEventListener(
        "click",
        () => {
          selectedHistoryId =
            meeting.id;

          renderHistoryList();

          renderHistoryDetail(
            meeting.id
          );
        }
      );

      historyList.appendChild(
        button
      );
    }
  );
}


function renderHistoryPlaceholder() {
  if (currentHistoryAudioUrl) {
    URL.revokeObjectURL(
      currentHistoryAudioUrl
    );

    currentHistoryAudioUrl =
      null;
  }

  historyDetail.innerHTML = `
    <div class="history-detail-placeholder">

      <div class="placeholder-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5h14v14H5z"></path>
          <path d="M9 9h6"></path>
          <path d="M9 13h6"></path>
          <path d="M9 17h3"></path>
        </svg>
      </div>

      <h2>Select a meeting</h2>

      <p>
        Choose a meeting from your history to view its complete
        intelligence report.
      </p>

    </div>
  `;
}


function renderHistoryDetail(id) {
  const meeting =
    historyMeetings.find(
      (item) =>
        item.id === id
    );

  if (!meeting) {
    renderHistoryPlaceholder();

    return;
  }

  if (currentHistoryAudioUrl) {
    URL.revokeObjectURL(
      currentHistoryAudioUrl
    );

    currentHistoryAudioUrl =
      null;
  }

  const summary =
    meeting.summary ||
    meeting.rawSummary ||
    "";

  const decisions =
    meeting.decisions ||
    "";

  const actionItems =
    meeting.actionItems ||
    "";

  historyDetail.innerHTML = `
    <div class="detail-top">

      <div class="detail-top-main">

        <span class="section-label">
          SAVED MEETING
        </span>

        <h2 class="detail-title"></h2>

        <span class="detail-date"></span>

      </div>

      <div class="detail-audio-actions"></div>

    </div>

    <div class="detail-audio-container"></div>

    <div class="detail-result-grid">

      <article class="detail-result-card full">

        <h3>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 4h14v16H5z"></path>
            <path d="M8 8h8"></path>
            <path d="M8 12h8"></path>
            <path d="M8 16h5"></path>
          </svg>

          Meeting Summary
        </h3>

        <div class="detail-result-card-content summary-detail"></div>

      </article>


      <article class="detail-result-card">

        <h3>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3 5 6v5c0 4.5 2.9 8.5 7 10 4.1-1.5 7-5.5 7-10V6l-7-3Z"></path>
            <path d="m8.5 12 2.2 2.2 4.8-5"></path>
          </svg>

          Key Decisions
        </h3>

        <div class="detail-result-card-content decisions-detail"></div>

      </article>


      <article class="detail-result-card">

        <h3>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="2"></rect>
            <path d="m8 12 2.5 2.5L16 9"></path>
          </svg>

          Action Items
        </h3>

        <div class="detail-result-card-content actions-detail"></div>

      </article>


      <article class="detail-result-card full">

        <h3>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"></path>
            <path d="M14 3v5h5"></path>
            <path d="M8 12h8"></path>
            <path d="M8 16h6"></path>
          </svg>

          Full Transcript
        </h3>

        <div class="detail-transcript transcript-detail"></div>

      </article>

    </div>
  `;


  const titleElement =
    historyDetail.querySelector(
      ".detail-title"
    );

  const dateElement =
    historyDetail.querySelector(
      ".detail-date"
    );

  titleElement.textContent =
    meeting.fileName ||
    "Untitled meeting";

  dateElement.textContent =
    formatDate(
      meeting.createdAt,
      true
    );


  const summaryElement =
    historyDetail.querySelector(
      ".summary-detail"
    );

  renderTextContent(
    summaryElement,
    summary,
    "No summary was saved."
  );


  const decisionsElement =
    historyDetail.querySelector(
      ".decisions-detail"
    );

  renderStructuredContent(
    decisionsElement,
    decisions,
    "No separate key decisions were saved."
  );


  const actionsElement =
    historyDetail.querySelector(
      ".actions-detail"
    );

  renderStructuredContent(
    actionsElement,
    actionItems,
    "No action items were saved."
  );


  const transcriptElement =
    historyDetail.querySelector(
      ".transcript-detail"
    );

  transcriptElement.textContent =
    meeting.transcript ||
    "No transcript was saved.";


  setupHistoryAudio(
    meeting
  );
}


function setupHistoryAudio(meeting) {
  const audioContainer =
    historyDetail.querySelector(
      ".detail-audio-container"
    );

  const actionContainer =
    historyDetail.querySelector(
      ".detail-audio-actions"
    );

  if (
    meeting.audioBlob
  ) {
    currentHistoryAudioUrl =
      URL.createObjectURL(
        meeting.audioBlob
      );

    const audioWrapper =
      document.createElement("div");

    audioWrapper.className =
      "detail-audio";

    const audio =
      document.createElement("audio");

    audio.controls =
      true;

    audio.preload =
      "metadata";

    audio.src =
      currentHistoryAudioUrl;

    audioWrapper.appendChild(
      audio
    );

    audioContainer.appendChild(
      audioWrapper
    );


    const download =
      document.createElement("a");

    download.className =
      "secondary-button small";

    download.href =
      currentHistoryAudioUrl;

    download.download =
      meeting.fileName ||
      "meeting-audio";

    download.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4v11"></path>
        <path d="m7 11 5 5 5-5"></path>
        <path d="M5 20h14"></path>
      </svg>
      Download Audio
    `;

    actionContainer.appendChild(
      download
    );

  } else {
    const unavailable =
      document.createElement("div");

    unavailable.className =
      "detail-audio";

    unavailable.innerHTML = `
      <div class="detail-audio-unavailable">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9"></circle>
          <path d="M8 12h8"></path>
        </svg>

        Original audio is not available in local browser storage for this meeting.
        The meeting report remains available.
      </div>
    `;

    audioContainer.appendChild(
      unavailable
    );
  }
}


/* =========================================================
   CLEAR HISTORY
========================================================= */

function openConfirmationModal() {
  if (!historyMeetings.length) {
    return;
  }

  confirmationModal.classList.remove(
    "hidden"
  );

  setTimeout(() => {
    modalCancelBtn.focus();
  }, 0);
}


function closeConfirmationModal() {
  confirmationModal.classList.add(
    "hidden"
  );
}


async function clearHistory() {
  modalConfirmBtn.disabled =
    true;

  try {
    await clearMeetingDatabase();

    selectedHistoryId = null;

    historyMeetings = [];

    closeConfirmationModal();

    await refreshHistory();

    showToast(
      "History cleared",
      "All locally saved meetings have been removed."
    );

  } catch (error) {
    console.error(error);

    showToast(
      "Unable to clear history",
      "The browser could not remove the saved meetings."
    );

  } finally {
    modalConfirmBtn.disabled =
      false;
  }
}


/* =========================================================
   CURRENT RESULTS CLEANUP
========================================================= */

function clearCurrentResults() {
  resultsSection.classList.add(
    "hidden"
  );

  summaryOutput.innerHTML = "";
  decisionsOutput.innerHTML = "";
  actionItemsOutput.innerHTML = "";

  transcriptOutput.textContent = "";

  currentAudioCard.classList.add(
    "hidden"
  );

  if (currentAudioObjectUrl) {
    URL.revokeObjectURL(
      currentAudioObjectUrl
    );

    currentAudioObjectUrl =
      null;
  }

  currentAudioPlayer.removeAttribute(
    "src"
  );

  currentAudioPlayer.load();

  currentAudioDownload.removeAttribute(
    "href"
  );
}


/* =========================================================
   ERROR HANDLING
========================================================= */

function showError(
  title,
  message
) {
  errorTitle.textContent =
    title;

  errorMessage.textContent =
    message;

  errorPanel.classList.remove(
    "hidden"
  );

  errorPanel.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}


function hideError() {
  errorPanel.classList.add(
    "hidden"
  );

  errorTitle.textContent =
    "";

  errorMessage.textContent =
    "";
}


function getFriendlyErrorTitle(error) {
  if (
    error &&
    error.status === 422
  ) {
    return "Invalid upload";
  }

  if (
    error &&
    error.message &&
    error.message.includes(
      "connect"
    )
  ) {
    return "Backend unavailable";
  }

  return "Unable to process meeting";
}


function getFriendlyErrorMessage(error) {
  if (!error) {
    return "Something went wrong while processing the meeting.";
  }

  if (
    error.status === 422
  ) {
    return "The backend could not accept this file. Please choose a supported audio recording.";
  }

  if (
    error.message &&
    error.message.includes(
      "connect"
    )
  ) {
    return "Unable to connect to the meeting processing service. Make sure the FastAPI backend is running at http://127.0.0.1:8000.";
  }

  if (
    error.message
  ) {
    return error.message;
  }

  return "Something went wrong while processing the meeting. Please try again.";
}


/* =========================================================
   TOAST
========================================================= */

function showToast(
  title,
  message
) {
  toastTitle.textContent =
    title;

  toastMessage.textContent =
    message;

  toast.classList.add(
    "show"
  );

  if (toastTimer) {
    clearTimeout(
      toastTimer
    );
  }

  toastTimer =
    setTimeout(() => {
      toast.classList.remove(
        "show"
      );
    }, 4500);
}


/* =========================================================
   FORMATTING
========================================================= */

function formatBytes(bytes) {
  if (
    !Number.isFinite(bytes) ||
    bytes <= 0
  ) {
    return "0 B";
  }

  const units = [
    "B",
    "KB",
    "MB",
    "GB"
  ];

  const index =
    Math.floor(
      Math.log(bytes) /
      Math.log(1024)
    );

  const safeIndex =
    Math.min(
      index,
      units.length - 1
    );

  const value =
    bytes /
    Math.pow(
      1024,
      safeIndex
    );

  return `${value.toFixed(
    value >= 10 ? 0 : 1
  )} ${units[safeIndex]}`;
}


function formatDate(
  dateValue,
  detailed = false
) {
  if (!dateValue) {
    return "Unknown date";
  }

  const date =
    new Date(dateValue);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "Unknown date";
  }

  if (detailed) {
    return date.toLocaleString(
      undefined,
      {
        dateStyle: "medium",
        timeStyle: "short"
      }
    );
  }

  return date.toLocaleDateString(
    undefined,
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
}


function formatRelativeDate(
  dateValue
) {
  const date =
    new Date(dateValue);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "Unknown";
  }

  const now =
    Date.now();

  const difference =
    now - date.getTime();

  const minute =
    60 * 1000;

  const hour =
    60 * minute;

  const day =
    24 * hour;

  if (difference < minute) {
    return "Just now";
  }

  if (difference < hour) {
    const minutes =
      Math.floor(
        difference / minute
      );

    return `${minutes}m ago`;
  }

  if (difference < day) {
    const hours =
      Math.floor(
        difference / hour
      );

    return `${hours}h ago`;
  }

  if (difference < 7 * day) {
    const days =
      Math.floor(
        difference / day
      );

    return `${days}d ago`;
  }

  return formatDate(
    dateValue
  );
}


function getPreviewText(text) {
  if (!text) {
    return "No meeting summary available.";
  }

  return text
    .replace(
      /^#{1,6}\s*/gm,
      ""
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim()
    .slice(0, 180);
}


/* =========================================================
   PAGE UNLOAD CLEANUP
========================================================= */

window.addEventListener(
  "beforeunload",
  () => {
    if (currentAudioObjectUrl) {
      URL.revokeObjectURL(
        currentAudioObjectUrl
      );
    }

    if (currentHistoryAudioUrl) {
      URL.revokeObjectURL(
        currentHistoryAudioUrl
      );
    }
  }
);