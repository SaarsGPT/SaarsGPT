import "./style.css";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const $ = (s, root=document) => root.querySelector(s);
const safeRead = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
};
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

const builtins = [
  {id:"saar",name:"Saar Sparky",type:"Original character",description:"A friendly, curious conversation partner.",personality:"Friendly, witty and curious. Speaks casually and naturally.",greeting:"Hey! What are we talking about today?",color:"blue"},
  {id:"martian",name:"Mr. Martian",type:"Comedy",description:"An extraterrestrial trying to understand Earth.",personality:"An inquisitive alien who misunderstands some Earth customs in amusing ways. Curious, observant and polite.",greeting:"Greetings, Earth resident. I have questions about your planet.",color:"green"},
  {id:"verity",name:"Verity",type:"Mystery",description:"A thoughtful character with a mysterious past.",personality:"Calm, perceptive, thoughtful and a little mysterious.",greeting:"Hello. I was wondering when you would arrive.",color:"violet"},
  {id:"blake",name:"Blake",type:"School roleplay",description:"A sarcastic rival who loves stirring up harmless drama.",personality:"Cocky, sarcastic and attention-seeking, but capable of being kind. Keep scenes age-appropriate.",greeting:"Well, look who decided to show up.",color:"orange"},
  {id:"vanessa",name:"Vanessa",type:"School roleplay",description:"Confident, sharp-tongued and full of personality.",personality:"Confident, dramatic and sharp-tongued, but capable of being kind. Keep scenes age-appropriate.",greeting:"Oh, this should be interesting.",color:"pink"},
  {id:"sherlock",name:"Sherlock Holmes",type:"Detective",description:"An observant detective who loves solving puzzles.",personality:"Analytical, observant, precise and occasionally blunt. Use original dialogue.",greeting:"You have a question. I can tell already.",color:"slate"}
];

const state = {
  page:"discover",
  characters:[...builtins, ...safeRead("sgpt_characters",[])],
  history:safeRead("sgpt_history",[]),
  selected:[],
  chat:null,
  mode:"character",
  status:"Checking connection…"
};

const navItems = [
  ["discover","⌂","Discover","WORKSPACE"],
  ["chats","▤","My chats","WORKSPACE"],
  ["characters","♙","Characters","WORKSPACE"],
  ["group","♧","Groupchat","WORKSPACE"],
  ["roleplay","✧","Roleplay","SPECIAL MODES"],
  ["nation","◎","Be the Nation","SPECIAL MODES"],
  ["akinator","◈","Akinator AI","SPECIAL MODES"]
];

function save() {
  localStorage.setItem("sgpt_characters", JSON.stringify(state.characters.filter(c => c.custom)));
  localStorage.setItem("sgpt_history", JSON.stringify(state.history.slice(-60)));
}
function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove("visible"), 2600);
}
function setPage(page) { state.page = page; render(); }
function initials(name) { return String(name || "?").trim().slice(0,1).toUpperCase(); }

function characterCard(c) {
  return `<button class="character-card" data-character="${escapeHTML(c.id)}">
    <span class="avatar ${escapeHTML(c.color || "custom")}">${escapeHTML(initials(c.name))}</span>
    <span class="card-copy"><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.description)}</small><em>${escapeHTML(c.type)}</em></span>
  </button>`;
}
function modeCard(id, icon, title, description) {
  return `<button class="mode-card" data-page="${id}"><span class="mode-icon">${icon}</span><strong>${title}</strong><small>${description}</small><span class="card-arrow">↗</span></button>`;
}
function pageHeading(kicker, title, description, action="") {
  return `<div class="page-heading"><div><div class="kicker">${kicker}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}
function shell(content) {
  const groups = ["WORKSPACE","SPECIAL MODES"];
  return `<div class="layout">
    <aside class="sidebar">
      <button class="brand" data-page="discover"><span class="brand-icon">S</span><span>Saars<span class="brand-light">GPT</span><small>Your own chat universe</small></span></button>
      <button class="new-chat" data-page="characters"><span>＋</span> New chat</button>
      ${groups.map(group => `<div class="nav-group"><div class="nav-label">${group}</div>${navItems.filter(n=>n[3]===group).map(n=>`<button class="nav-link ${state.page===n[0]?"active":""}" data-page="${n[0]}"><span>${n[1]}</span>${n[2]}</button>`).join("")}</div>`).join("")}
      <div class="sidebar-bottom"><div class="profile-dot">S</div><div><strong>SaarsGPT</strong><small>Personal workspace</small></div><span class="online-dot"></span></div>
    </aside>
    <main class="main">
      <header class="topbar"><div class="mobile-brand">SaarsGPT</div><div class="breadcrumb">Workspace <span>/</span> <strong>${navItems.find(n=>n[0]===state.page)?.[2] || "Chat"}</strong></div><div class="connection"><i></i>${escapeHTML(state.status)}</div></header>
      <section class="content">${content}</section>
    </main>
  </div><div id="toast" class="toast"></div>`;
}
function discoverPage() {
  return `<section class="hero"><div class="hero-copy"><div class="kicker light">WELCOME TO SAARSGPT</div><h1>Your next conversation<br>starts here.</h1><p>Meet characters, create your own, build stories, or step into the role of a nation. One place for all your ideas.</p><button class="button button-light" data-page="characters">Explore characters <span>→</span></button></div><div class="hero-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="hero-orb">S</div><span class="float-chip chip-one">✦ Create</span><span class="float-chip chip-two">◎ Explore</span><span class="float-chip chip-three">↗ Chat</span></div></section>
  <div class="section-title"><div><div class="kicker">YOUR WORKSPACE</div><h2>Explore modes</h2><p>Choose how you want to use SaarsGPT.</p></div></div>
  <div class="mode-grid">
    ${modeCard("characters","♙","Character chat","Talk with characters or create your own.")}
    ${modeCard("group","♧","Groupchat","Bring multiple characters together.")}
    ${modeCard("roleplay","✧","Roleplay","Create a scene and shape the story.")}
    ${modeCard("nation","◎","Be the Nation","Represent a real or fictional country in chat.")}
    ${modeCard("akinator","◈","Akinator AI","Think of someone and let the AI guess.")}
  </div>
  <div class="section-title section-gap"><div><div class="kicker">GET STARTED</div><h2>Featured characters</h2><p>Pick a character to start a conversation.</p></div><button class="text-button" data-page="characters">View all →</button></div>
  <div class="character-grid">${state.characters.slice(0,4).map(characterCard).join("")}</div>`;
}
function charactersPage() {
  return `${pageHeading("DISCOVER","Characters","Built-in personalities and characters you create.",'<button class="button button-primary" data-action="create">＋ Create character</button>')}
    <div class="character-grid">${state.characters.map(characterCard).join("")}</div>`;
}
function chatsPage() {
  const rows = state.history.slice().reverse().map((h,i)=>`<button class="history-row" data-history="${state.history.length-1-i}"><span class="history-icon">▤</span><span><strong>${escapeHTML(h.title)}</strong><small>${escapeHTML(h.kind)} · ${escapeHTML(h.date)}</small><small>${escapeHTML(h.preview)}</small></span><b>→</b></button>`).join("");
  return `${pageHeading("YOUR WORKSPACE","My chats","Your recent conversations are saved in this browser.")}<div class="surface history-list">${rows || '<div class="empty-state"><div>▤</div><h3>No conversations yet</h3><p>Start a chat with a character to see it here.</p><button class="button button-primary" data-page="characters">Find a character</button></div>'}</div>`;
}
function groupPage() {
  return `${pageHeading("MULTI-CHARACTER","Groupchat","Select at least two characters to bring into one conversation.")}
  <div class="surface"><div class="section-inline"><h2>Choose participants</h2><span class="counter" id="selected-count">0 selected</span></div><div class="character-grid compact">${state.characters.map(c=>`<button class="select-card ${state.selected.includes(c.id)?"selected":""}" data-select="${escapeHTML(c.id)}"><span class="avatar ${escapeHTML(c.color||"custom")}">${initials(c.name)}</span><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.description)}</small></button>`).join("")}</div><div class="field"><label>GROUP NAME</label><input id="group-name" placeholder="The group chat"></div><button class="button button-primary" data-action="start-group">Start groupchat →</button></div>`;
}
function roleplayPage() {
  return `${pageHeading("STORY MODE","Roleplay","Set up a scene, choose characters, and decide what happens next.")}
  <div class="surface form-surface"><div class="field"><label>SCENARIO</label><select id="scenario"><option>Everyday life</option><option>School life</option><option>Medieval kingdom</option><option>Space exploration</option><option>Mystery investigation</option><option>Custom scenario</option></select></div><div class="field"><label>YOUR ROLE</label><input id="your-role" placeholder="Who are you in this story?"></div><div class="field"><label>STORY PREMISE</label><textarea id="premise" placeholder="Describe what is happening…"></textarea></div><div class="field"><label>CHARACTERS</label><div class="pill-list">${state.characters.map(c=>`<button class="pill-choice" data-rp="${escapeHTML(c.id)}">${escapeHTML(c.name)}</button>`).join("")}</div></div><button class="button button-primary" data-action="start-roleplay">Start roleplay →</button></div>`;
}
function nationPage() {
  return `${pageHeading("NATION CHAT","Be the Nation","You represent a real or fictional country. The AI plays the other participants in a normal conversation.")}
  <div class="surface form-surface"><div class="field"><label>CHOOSE A COUNTRY</label><select id="country"><option value="">Select a country…</option>${["Germany","United States","France","Japan","United Kingdom","Russia","China","Brazil","India","Canada"].map(c=>`<option>${c}</option>`).join("")}<option>Other / custom country</option></select></div><div class="field"><label>OR CREATE YOUR OWN COUNTRY</label><input id="custom-country" placeholder="Your country's name"></div><div class="two-fields"><div class="field"><label>CAPITAL (OPTIONAL)</label><input id="capital" placeholder="Capital city"></div><div class="field"><label>GOVERNMENT (OPTIONAL)</label><input id="government" placeholder="Republic, monarchy…"></div></div><div class="field"><label>BACKGROUND / STARTING SITUATION</label><textarea id="background" placeholder="Describe your country's situation, era or alternate-history setting…"></textarea></div><button class="button button-primary" data-action="start-nation">Enter your nation →</button></div>`;
}
function akinatorPage() {
  return `${pageHeading("GUESSING GAME","Akinator AI","Think of a real person or fictional character. The AI will ask questions and try to guess.")}
  <div class="surface form-surface narrow"><div class="akinator-mark">◈</div><div class="field"><label>OPTIONAL CLUES</label><textarea id="akinator-clues" placeholder="For example: real person, historical, musician…"></textarea></div><button class="button button-primary" data-action="start-akinator">Start guessing →</button></div>`;
}
function chatPage() {
  const chat = state.chat;
  return `<div class="chat-layout"><aside class="surface chat-info"><div class="kicker">CONVERSATION</div><h2>${escapeHTML(chat.title)}</h2><p>${escapeHTML(chat.subtitle || "Your conversation")}</p><button class="button button-quiet" data-page="discover">← Back to workspace</button><div class="chat-info-bottom"><span class="online-dot"></span> Saved in this browser</div></aside><section class="surface chat-panel"><div class="chat-title"><div><strong>${escapeHTML(chat.title)}</strong><small>SaarsGPT conversation</small></div><span class="counter">AI chat</span></div><div class="messages" id="messages">${chat.messages.map(m=>`<div class="message ${m.role==="user"?"from-user":""}"><small>${m.role==="user"?"YOU":escapeHTML(m.name||"SAARSGPT")}</small><p>${escapeHTML(m.content)}</p></div>`).join("")}</div><form class="composer" id="composer"><input id="message-input" autocomplete="off" placeholder="Write a message…" required><button class="button button-primary" type="submit">Send ↑</button></form></section></div>`;
}
function render() {
  const pages = {discover:discoverPage,characters:charactersPage,chats:chatsPage,group:groupPage,roleplay:roleplayPage,nation:nationPage,akinator:akinatorPage,chat:chatPage};
  $("#app").innerHTML = shell((pages[state.page] || discoverPage)());
  const count = $("#selected-count");
  if (count) count.textContent = `${state.selected.length} selected`;
  if (state.page==="chat") scrollMessages();
}
function scrollMessages(){ const box=$("#messages"); if(box) box.scrollTop=box.scrollHeight; }

async function checkBackend() {
  if (!API_BASE) {
    state.status = "Website online · AI backend not connected";
    render();
    return;
  }
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    if (!response.ok) throw new Error("offline");
    const data = await response.json();
    state.status = data.aiConfigured ? "AI connected" : "Backend online · API key missing";
  } catch { state.status = "AI backend unavailable"; }
  render();
}
function beginChat(mode,title,participants,greeting,subtitle="") {
  state.mode=mode;
  state.chat={mode,title,subtitle,messages:[{role:"assistant",name:mode==="nation"?"WORLD":participants[0]?.name||"SAARSGPT",content:greeting}],participants};
  state.page="chat";
  addHistory();
  render();
}
function addHistory() {
  if (!state.chat) return;
  state.history.push({title:state.chat.title,kind:state.chat.mode,date:new Date().toLocaleString(),preview:state.chat.messages.filter(m=>m.role==="user").at(-1)?.content || "New conversation"});
  state.history=state.history.slice(-60);
  save();
}
function updateHistory() {
  if (!state.chat) return;
  const entry=state.history.findLast?.(h=>h.title===state.chat.title) || state.history[state.history.length-1];
  if(entry) entry.preview=state.chat.messages.filter(m=>m.role==="user").at(-1)?.content || entry.preview;
  save();
}
async function sendMessage(text) {
  const chat=state.chat;
  if (!chat) return;
  chat.messages.push({role:"user",content:text});
  render();
  const sendButton=$(".composer button");
  if(sendButton){sendButton.disabled=true;sendButton.textContent="…";}
  const participants=chat.participants || [];
  const cast=participants.map(p=>`${p.name}: ${p.personality}`).join("\n");
  let instructions="";
  if(chat.mode==="character") instructions=`You are roleplaying as ${participants[0]?.name}. Personality: ${participants[0]?.personality}. Stay in character and use original dialogue.`;
  if(chat.mode==="group") instructions=`Run a natural group conversation with these characters:\n${cast}\nLet one or two relevant characters speak per reply and label who is speaking.`;
  if(chat.mode==="roleplay") instructions=`Run an interactive, age-appropriate roleplay. Scenario and character details: ${chat.subtitle}. Characters:\n${cast}\nNever decide the user's actions or thoughts.`;
  if(chat.mode==="nation") instructions=`This is a normal conversational nation roleplay. The user represents ${chat.subtitle}. You play other countries, leaders, diplomats, media and world events as appropriate. Keep fictional events distinct from factual history.`;
  if(chat.mode==="akinator") instructions="Play a family-friendly guessing game. Ask one concise yes/no-style question at a time, track answers, and eventually make a guess.";
  if (!API_BASE) {
    chat.messages.push({role:"assistant",name:"SaarsGPT",content:"The website is published, but its AI backend has not been connected yet. The interface and character tools work; the live AI chat needs a separately hosted backend."});
    render(); updateHistory(); return;
  }
  try {
    const response=await fetch(`${API_BASE}/api/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({instructions,messages:chat.messages.map(m=>({role:m.role,content:m.content}))})});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error || "The AI service returned an error.");
    chat.messages.push({role:"assistant",name:chat.mode==="nation"?"WORLD":chat.mode==="group"?"GROUPCHAT":participants[0]?.name||"SAARSGPT",content:data.reply});
  } catch(error) {
    chat.messages.push({role:"assistant",name:"SAARSGPT",content:`I couldn't reach the AI service: ${error.message}`});
  }
  render(); updateHistory();
}
function openCreator() {
  const backdrop=document.createElement("div");
  backdrop.className="modal-backdrop";
  backdrop.innerHTML=`<form class="modal" id="creator-form"><div class="modal-top"><div><div class="kicker">CHARACTER STUDIO</div><h2>Create a character</h2></div><button type="button" class="icon-button" data-close>×</button></div><div class="field"><label>NAME</label><input name="name" maxlength="50" required placeholder="Character name"></div><div class="field"><label>SHORT DESCRIPTION</label><input name="description" maxlength="150" placeholder="A short introduction"></div><div class="field"><label>PERSONALITY / INSTRUCTIONS</label><textarea name="personality" maxlength="1800" required placeholder="How do they speak? What are they like?"></textarea></div><div class="field"><label>FIRST MESSAGE</label><textarea name="greeting" maxlength="700" placeholder="What do they say when a chat begins?">Hello! Nice to meet you.</textarea></div><div class="modal-actions"><button type="button" class="button button-quiet" data-close>Cancel</button><button class="button button-primary">Save character</button></div></form>`;
  document.body.append(backdrop);
  backdrop.addEventListener("click",e=>{if(e.target===backdrop||e.target.closest("[data-close]"))backdrop.remove();});
  $("#creator-form",backdrop).addEventListener("submit",e=>{
    e.preventDefault();
    const f=new FormData(e.target), name=String(f.get("name")).trim();
    state.characters.push({id:`custom-${Date.now()}`,name,description:String(f.get("description")).trim()||"A character created by you.",personality:String(f.get("personality")).trim(),greeting:String(f.get("greeting")).trim()||"Hello!",type:"Your character",color:"custom",custom:true});
    save();backdrop.remove();render();toast("Character saved!");
  });
}

document.addEventListener("click",e=>{
  const page=e.target.closest("[data-page]");
  if(page){setPage(page.dataset.page);return;}
  const character=e.target.closest("[data-character]");
  if(character){const c=state.characters.find(x=>x.id===character.dataset.character);if(c)beginChat("character",c.name,[c],c.greeting,c.description);return;}
  const select=e.target.closest("[data-select]");
  if(select){const id=select.dataset.select;state.selected=state.selected.includes(id)?state.selected.filter(x=>x!==id):[...state.selected,id];render();return;}
  const rp=e.target.closest("[data-rp]");
  if(rp){rp.classList.toggle("chosen");return;}
  const history=e.target.closest("[data-history]");
  if(history){const h=state.history[Number(history.dataset.history)];if(h)toast("Past chat previews are saved here; start a new chat to continue.");return;}
  const action=e.target.closest("[data-action]")?.dataset.action;
  if(action==="create"){openCreator();return;}
  if(action==="start-group"){
    const participants=state.selected.map(id=>state.characters.find(c=>c.id===id)).filter(Boolean);
    if(participants.length<2){toast("Choose at least two characters.");return;}
    beginChat("group",$("#group-name").value.trim()||"New groupchat",participants,`${participants.map(p=>p.name).join(", ")} joined the group.`, "Group conversation");state.selected=[];return;
  }
  if(action==="start-roleplay"){
    const ids=[...document.querySelectorAll("[data-rp].chosen")].map(x=>x.dataset.rp);
    const participants=ids.map(id=>state.characters.find(c=>c.id===id)).filter(Boolean);
    if(!participants.length)participants.push(state.characters[0]);
    const setup=`Scenario: ${$("#scenario").value}. Your role: ${$("#your-role").value||"your character"}. Premise: ${$("#premise").value}`;
    beginChat("roleplay",$("#scenario").value,participants,`The scene begins. ${setup}\nWhat do you do?`,setup);return;
  }
  if(action==="start-nation"){
    const nation=$("#custom-country").value.trim()||$("#country").value;
    if(!nation){toast("Choose a country or enter your own.");return;}
    const details=[$("#capital").value,$("#government").value,$("#background").value].filter(Boolean).join(". ");
    beginChat("nation",nation,[],`You are now representing ${nation}. ${details}\nWhat would you like to say or do?`,nation);return;
  }
  if(action==="start-akinator"){
    const clues=$("#akinator-clues").value.trim();
    beginChat("akinator","Akinator AI",[],"Think of someone. I will ask one question at a time. Is the person or character real?",clues);return;
  }
});
document.addEventListener("submit",e=>{
  if(e.target.id!=="composer")return;
  e.preventDefault();
  const input=$("#message-input"),value=input.value.trim();
  if(value){sendMessage(value);}
});
render();
checkBackend();
