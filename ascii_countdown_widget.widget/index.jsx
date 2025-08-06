/*
 * A simple Übersicht widget that displays ASCII art along with a countdown
 * to a specified date.  The widget fetches its data from a remote JSON
 * file (hosted on GitHub or any other HTTP server) and updates itself
 * automatically.  You can update the ASCII art or the target date by
 * editing the JSON file — no need to touch this widget code.  See
 * README.md for setup instructions.
 */

// URL of the JSON file that contains the ASCII art and target date.
// Replace <username> and <repo> with your GitHub username and repository.
// The JSON should have the form: { "ascii": "...", "date": "2025-08-15T15:00:00+07:00" }
var dataURL = "https://raw.githubusercontent.com/yourusername/yourrepo/main/widget_data.json";

// Use curl via a shell command to fetch the JSON. curl is present on macOS by default
// and does not require any developer tools to run.
command = `curl -fsSL ${dataURL}`;

// Refresh the remote JSON once a minute (60000 ms).  More frequent updates
// will increase network traffic unnecessarily.  Countdown updates are
// performed in the browser every second via setInterval in afterRender.
refreshFrequency = 60000;

// Global storage for the last-fetched ASCII art and date.  These variables
// persist across render/update cycles and allow the countdown to update
// smoothly between network fetches.
var widgetData = {
  ascii: '',
  date: ''
};

// Helper: escape HTML special characters so that ASCII symbols render
// correctly in the browser.  Without escaping, characters like < and >
// would be interpreted as HTML and disappear from view.
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Helper: format a time difference (in milliseconds) into a human‑readable
// string.  The format includes days, hours, minutes and seconds.  If the
// target date has already passed, all fields will be zero.
function formatDiff(ms) {
  var totalSeconds = Math.floor(ms / 1000);
  if (totalSeconds < 0) totalSeconds = 0;
  var days = Math.floor(totalSeconds / 86400);
  var hours = Math.floor((totalSeconds % 86400) / 3600);
  var minutes = Math.floor((totalSeconds % 3600) / 60);
  var seconds = totalSeconds % 60;
  return (
    days + 'd ' +
    hours.toString().padStart(2, '0') + 'h ' +
    minutes.toString().padStart(2, '0') + 'm ' +
    seconds.toString().padStart(2, '0') + 's'
  );
}

/*
 * The render function receives the output of the shell command and returns
 * HTML markup to display.  It parses the JSON, stores it in widgetData,
 * computes the initial countdown string and escapes the ASCII art for
 * display.  The countdown will be updated in afterRender.
 */
render = function (output) {
  try {
    var data = JSON.parse(output);
    widgetData.ascii = data.ascii || '';
    widgetData.date = data.date || '';
  } catch (e) {
    // If the JSON fails to parse, show an error.  This usually means the
    // URL is incorrect or unreachable.
    return '<div class="error">⚠ Error fetching data. Check your widget_data.json URL.</div>';
  }
  var target = new Date(widgetData.date);
  var now = new Date();
  var diffMs = target - now;
  var countdown = formatDiff(diffMs);
  var asciiEscaped = escapeHTML(widgetData.ascii);
  return (
    '<pre class="ascii-art">' + asciiEscaped + '</pre>' +
    '<div class="countdown">' + countdown + '</div>'
  );
};

/*
 * afterRender runs once, after the widget has been inserted into the DOM.
 * Here we set up a one‑second interval to update the countdown text
 * directly in the DOM without re‑running the shell command.  This makes
 * the countdown tick smoothly while the ASCII art remains static.
 */
afterRender = function (domEl) {
  setInterval(function () {
    if (!widgetData.date) return;
    var target = new Date(widgetData.date);
    var now = new Date();
    var diffMs = target - now;
    var countdownText = formatDiff(diffMs);
    var countdownEl = domEl.querySelector('.countdown');
    if (countdownEl) {
      countdownEl.textContent = countdownText;
    }
  }, 1000);
};

/*
 * Stylus CSS controlling the widget’s appearance.  The position (top, left)
 * can be changed to move the widget around the screen.  Colors are chosen
 * to be legible on both light and dark backgrounds.  A subtle shadow is
 * applied for contrast.  The ASCII art slowly cycles through colors
 * defined in the colorCycle keyframes below.
 */
// Stylus code must be provided as a normal JavaScript string.  Use a
// template literal (backtick) so that newlines can be embedded directly.
style = `
  top: 20px
  left: 20px
  width: auto
  background: rgba(0,0,0,0.5)
  padding: 12px
  border-radius: 8px
  font-family: Menlo, Monaco, monospace
  font-size: 14px
  color: #ffffff
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.4)

  .ascii-art
    margin: 0
    line-height: 1.1
    animation: colorCycle 8s infinite

  .countdown
    margin-top: 8px
    font-weight: bold
    font-size: 16px
    text-align: center
    color: #ffd700

  @keyframes colorCycle
    0%
      color: #ff6b6b
    25%
      color: #f0e130
    50%
      color: #4ecdc4
    75%
      color: #1a535c
    100%
      color: #ff6b6b
`;