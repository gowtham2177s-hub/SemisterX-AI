const chatBox = document.getElementById("chatBox");
const input = document.getElementById("input");

let speechEnabled = true;
let recognition;
let voiceOn = false;
let lastAIResponse = "";

// ======================
// CHAT
// ======================

function addMessage(text, sender) {

const div = document.createElement("div");

div.className = "message ${sender}";

div.innerText = text;

chatBox.appendChild(div);

chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {

const message = input.value.trim();

if (!message) return;

addMessage(message, "user");

input.value = "";

try {

const response = await fetch(
  "http://localhost:3000/chat",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: message
    })
  }
);

const data = await response.json();

addMessage(data.reply, "ai");

saveAIResponse(data.reply);

} catch (error) {

console.error(error);

addMessage(
  "❌ Error connecting to AI",
  "ai"
);

}
}

// ======================
// MENU
// ======================

function toggleMenu() {

const menu = document.getElementById("menu");

if (menu) {
menu.classList.toggle("show");
}
}

function newChat() {

chatBox.innerHTML = "";

const welcome =
document.getElementById("welcome");

if (welcome) {
chatBox.appendChild(welcome);
}
}

// ======================
// FILES
// ======================

function handleImage(event) {

const file = event.target.files[0];

if (file) {

addMessage(
  "📷 Image Selected: " + file.name,
  "user"
);

}
}

function handleFile(event) {

const file = event.target.files[0];

if (file) {

addMessage(
  "📄 File Selected: " + file.name,
  "user"
);

}
}

async function uploadPDF(event) {

const file = event.target.files[0];

if (!file) return;

const formData = new FormData();

formData.append("pdf", file);

addMessage(
"📕 Uploading PDF...",
"user"
);

try {

const response = await fetch(
  "http://localhost:3000/upload-pdf",
  {
    method: "POST",
    body: formData
  }
);

const data = await response.json();

addMessage(
  data.summary,
  "ai"
);

saveAIResponse(data.summary);

} catch (error) {

console.error(error);

addMessage(
  "❌ PDF upload failed",
  "ai"
);

}
}

// ======================
// YOUTUBE
// ======================

function showYouTubeInput() {

const modal =
document.getElementById("youtubeModal");

if (modal) {
modal.style.display = "flex";
}
}

function closeYouTubeModal() {

const modal =
document.getElementById("youtubeModal");

if (modal) {
modal.style.display = "none";
}
}

async function summarizeYouTube() {

const url =
document.getElementById("youtubeLink").value;

if (!url) {

alert(
  "Please enter a YouTube URL"
);

return;

}

try {

const response =
  await fetch(
    "http://localhost:3000/youtube-summary",
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json"
      },
      body: JSON.stringify({
        url
      })
    }
  );

const data =
  await response.json();

addMessage(
  data.summary,
  "ai"
);

saveAIResponse(
  data.summary
);

closeYouTubeModal();

} catch (error) {

console.error(error);

addMessage(
  "❌ Failed to summarize video",
  "ai"
);

}
}

// ======================
// QUIZ
// ======================

function saveAIResponse(text) {

lastAIResponse = text;
}

async function generateQuiz() {

if (!lastAIResponse) {

alert(
  "Ask AI something first before generating a quiz."
);

return;

}

try {

const response =
  await fetch(
    "http://localhost:3000/quiz",
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json"
      },
      body: JSON.stringify({
        content:
          lastAIResponse
      })
    }
  );

const data =
  await response.json();

addMessage(
  "📝 QUIZ\n\n" +
  data.quiz,
  "ai"
);

} catch (error) {

console.error(error);

addMessage(
  "❌ Quiz generation failed",
  "ai"
);

}
}

// ======================
// VOICE
// ======================

function startVoice() {

if (
!(
"webkitSpeechRecognition"
in window
)
) {

alert(
  "Voice input not supported"
);

return;

}

recognition =
new webkitSpeechRecognition();

recognition.lang = "en-US";

recognition.start();

recognition.onresult =
function(event) {

  input.value =
    event.results[0][0].transcript;
};

}

function toggleAIVoice() {

speechEnabled =
!speechEnabled;

if (!speechEnabled) {

window.speechSynthesis.cancel();

}
}

// ======================
// PLACEHOLDER FEATURES
// ======================

function generateImage() {

addMessage(
"🎨 AI Image Generator Coming Soon...",
"ai"
);
}

function deepThinking() {

addMessage(
"🧠 Deep Thinking Mode Activated",
"ai"
);
}