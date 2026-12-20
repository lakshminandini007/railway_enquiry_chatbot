// Railway Enquiry Chatbot - front-end demo using plain JavaScript
const $ = (selector) => document.querySelector(selector);

$("#year").textContent = new Date().getFullYear();
$("#journeyDate").min = new Date().toISOString().split("T")[0];

// Mobile navigation
$("#menuToggle").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
$("#navLinks").querySelectorAll("a").forEach(link => link.addEventListener("click", () => $("#navLinks").classList.remove("open")));

// Sample train data only. Replace with an authorised live railway API for real schedules.
const sampleTrains = [
  {number:"12785", name:"Intercity Express", from:"Hyderabad", to:"Bengaluru", depart:"06:15", arrive:"14:30"},
  {number:"17211", name:"Passenger Express", from:"Hyderabad", to:"Vijayawada", depart:"08:40", arrive:"15:20"},
  {number:"12608", name:"Southern Express", from:"Chennai", to:"Bengaluru", depart:"07:00", arrive:"12:45"},
  {number:"17415", name:"Rayalaseema Express", from:"Kurnool", to:"Vijayawada", depart:"09:10", arrive:"16:05"},
  {number:"12627", name:"Karnataka Express", from:"Bengaluru", to:"New Delhi", depart:"19:20", arrive:"10:30"}
];
$("#trainForm").addEventListener("submit", event => {
  event.preventDefault();
  const from = $("#fromStation").value.trim();
  const to = $("#toStation").value.trim();
  const date = $("#journeyDate").value;
  const output = $("#trainResults");
  if (from.toLowerCase() === to.toLowerCase()) {
    output.innerHTML = '<div class="train-result">Please choose two different stations.</div>';
    return;
  }
  const matches = sampleTrains.filter(t => t.from.toLowerCase() === from.toLowerCase() && t.to.toLowerCase() === to.toLowerCase());
  output.innerHTML = "";
  if (!matches.length) {
    output.innerHTML = `<div class="train-result"><div><h3>No sample trains found</h3><p>No demo service is listed from ${escapeHTML(from)} to ${escapeHTML(to)}. Try Hyderabad to Bengaluru, Hyderabad to Vijayawada, Chennai to Bengaluru, Kurnool to Vijayawada, or Bengaluru to New Delhi.</p></div></div>`;
    return;
  }
  matches.forEach(t => {
    const card = document.createElement("article");
    card.className = "train-result";
    card.innerHTML = `<div><h3>${t.name} <span style="color:#8292a2;font-size:12px">#${t.number}</span></h3><p>${escapeHTML(t.from)} → ${escapeHTML(t.to)} · ${date}</p></div><div class="train-time">${t.depart} → ${t.arrive}</div>`;
    output.appendChild(card);
  });
});
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

// Browser location (requires permission; localhost or HTTPS).
$("#locationBtn").addEventListener("click", () => {
  const output = $("#locationOutput");
  if (!navigator.geolocation) {
    output.textContent = "Geolocation is not supported by this browser.";
    return;
  }
  output.textContent = "Requesting location permission…";
  navigator.geolocation.getCurrentPosition(
    position => {
      const {latitude, longitude} = position.coords;
      output.textContent = `Latitude: ${latitude.toFixed(5)}, Longitude: ${longitude.toFixed(5)}`;
    },
    error => {
      const messages = {1:"Location permission was denied. Allow it in your browser settings.",2:"Your location is currently unavailable.",3:"Location request timed out."};
      output.textContent = messages[error.code] || "Could not get your location.";
    },
    {enableHighAccuracy:true, timeout:10000}
  );
});

// Chatbot panel controls
function openChat() { $("#chatPanel").hidden = false; $("#chatInput").focus(); }
function closeChat() { $("#chatPanel").hidden = true; }
$("#chatLauncher").addEventListener("click", openChat);
$("#openChatHero").addEventListener("click", openChat);
$("#openChatContact").addEventListener("click", openChat);
$("#closeChat").addEventListener("click", closeChat);

const answers = [
  {keys:["book","booking","ticket","reserve"], reply:"You can book tickets using the official IRCTC website or app, or an authorised reservation counter. Check passenger details and ticket status before travel."},
  {keys:["cancel","refund"], reply:"Cancellation and refund rules depend on your ticket type and timing. Please check the current rules on the official IRCTC website."},
  {keys:["luggage","bag","baggage"], reply:"Carry permitted luggage only. Allowances and charges can differ by class and current railway rules. Check official railway guidance before travel."},
  {keys:["status","running","live train","where is my train"], reply:"This demo cannot access live train running data. Check official Indian Railways enquiry services for current train status."},
  {keys:["platform"], reply:"Platform information can change. Check station display boards and official announcements when you arrive."},
  {keys:["location","near me","gps"], reply:"Use the 'Get My Location' button in the Railway Information section and allow browser location permission. This demo shows coordinates only."},
  {keys:["pnr"], reply:"This demo does not check PNR status. Use the official railway enquiry service to check your PNR."},
  {keys:["time","schedule","train"], reply:"Use the Train Search section to explore the sample train services in this demo. For real schedules, check official railway sources."},
  {keys:["hello","hi","hey"], reply:"Hello! 👋 I can help with ticket booking, luggage rules, train status, PNR and station information. What would you like to know?"},
  {keys:["help"], reply:"Try asking: 'How can I book a ticket?', 'What are luggage rules?', 'How do I check train status?' or 'How can I check PNR?'."}
];
function getBotReply(question) {
  const q = question.toLowerCase();
  const found = answers.find(item => item.keys.some(key => q.includes(key)));
  return found ? found.reply : "Thanks for your question! I can answer basic questions about tickets, cancellations, luggage, PNR, train status and location. For accurate or current information, please use official Indian Railways services.";
}
function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = `message ${type}`;
  message.textContent = text;
  $("#chatMessages").appendChild(message);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
}
function sendChat(question) {
  const clean = question.trim();
  if (!clean) return;
  addMessage(clean, "user");
  $("#chatInput").value = "";
  window.setTimeout(() => addMessage(getBotReply(clean), "bot"), 350);
}
$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  sendChat($("#chatInput").value);
});
document.querySelectorAll(".quick-replies button").forEach(button => {
  button.addEventListener("click", () => sendChat(button.dataset.question));
});
