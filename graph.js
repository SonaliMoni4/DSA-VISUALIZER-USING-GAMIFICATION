// ----- Graph Simulator -----
let svg = null, logList = null;
let nodes = [], edges = [];
let nodeCount = 0;

// ----- Logs -----
function logAction(msg){
  if(!logList) return;
  const div = document.createElement("div");
  div.className = "log-item";
  div.textContent = msg;
  logList.appendChild(div);
  logList.scrollTop = logList.scrollHeight;
}

// ----- Add Node -----
function addNode(){
  nodeCount++;
  const node = {
    id: nodeCount,
    x: Math.random()*500 + 50,
    y: Math.random()*300 + 50
  };
  nodes.push(node);

  const circle = document.createElementNS("http://www.w3.org/2000/svg","circle");
  circle.setAttribute("cx", node.x);
  circle.setAttribute("cy", node.y);
  circle.setAttribute("r", 18);
  circle.setAttribute("fill","#4cafef");
  circle.setAttribute("stroke","#fff");
  circle.setAttribute("stroke-width","2");
  circle.classList.add("graph-node");
  svg.appendChild(circle);

  const label = document.createElementNS("http://www.w3.org/2000/svg","text");
  label.setAttribute("x", node.x);
  label.setAttribute("y", node.y + 5);
  label.setAttribute("text-anchor","middle");
  label.setAttribute("fill","#fff");
  label.textContent = node.id;
  svg.appendChild(label);

  anime({
    targets: circle,
    r: [0, 18],
    easing: "easeOutElastic(1, .5)",
    duration: 600
  });

  logAction(`Added Node ${node.id}`);
}

// ----- Add Edge -----
function addEdge(){
  if(nodes.length < 2) return logAction("⚠️ Need at least 2 nodes to add an edge!");
  let n1 = nodes[Math.floor(Math.random()*nodes.length)];
  let n2 = nodes[Math.floor(Math.random()*nodes.length)];
  if(n1.id === n2.id) return logAction("⚠️ Can't connect node to itself!");
  const exists = edges.some(e => (e[0].id === n1.id && e[1].id === n2.id) || (e[0].id === n2.id && e[1].id === n1.id));
  if(exists) return logAction(`⚠️ Edge between Node ${n1.id} & Node ${n2.id} already exists!`);
  edges.push([n1,n2]);

  const line = document.createElementNS("http://www.w3.org/2000/svg","line");
  line.setAttribute("x1", n1.x);
  line.setAttribute("y1", n1.y);
  line.setAttribute("x2", n2.x);
  line.setAttribute("y2", n2.y);
  line.setAttribute("stroke","#4cafef");
  line.setAttribute("stroke-width","2");
  line.classList.add("graph-edge");
  svg.insertBefore(line, svg.firstChild);

  anime({
    targets: line,
    strokeDasharray: [0, 200],
    easing: "easeOutExpo",
    duration: 500
  });

  logAction(`Connected Node ${n1.id} ↔ Node ${n2.id}`);
}

// ----- Auto Generate -----
function autoGraph(){
  while(nodes.length < 6) addNode();
  for(let i=0;i<6;i++){
    let n1 = nodes[i];
    let n2 = nodes[(i+1)%6];
    const exists = edges.some(e => (e[0].id === n1.id && e[1].id === n2.id) || (e[0].id === n2.id && e[1].id === n1.id));
    if(!exists){
      edges.push([n1,n2]);
      const line = document.createElementNS("http://www.w3.org/2000/svg","line");
      line.setAttribute("x1", n1.x);
      line.setAttribute("y1", n1.y);
      line.setAttribute("x2", n2.x);
      line.setAttribute("y2", n2.y);
      line.setAttribute("stroke","#4cafef");
      line.setAttribute("stroke-width","2");
      svg.insertBefore(line, svg.firstChild);
    }
  }
  logAction("Auto-generated 6 connected nodes!");
}

// ----- Reset -----
function resetGraph(){
  svg.innerHTML = "";
  logList.innerHTML = "";
  nodes=[], edges=[], nodeCount=0;
  logAction("Graph reset!");
}

// ----- Quiz -----
const graphQuestions = [
  {q:"A Graph is made of?", options:["Nodes","Edges","Both Nodes & Edges","Paths"], answer:2},
  {q:"What is a directed edge? ", options:["Edge with arrow","Edge without arrow","Node","Cycle"], answer:0},
  {q:"DFS stands for?", options:["Depth First Search","Distance From Start","Directed Fast Search","None"], answer:0},
  {q:"Minimum nodes required to have an edge?", options:["1","2","3","Depends"], answer:1},
  {q:"Which graph is cyclic?", options:["Tree","DAG","Cycle Graph","Path"], answer:2}
];

let graphQuizArea, graphStart, graphResult, graphResultText, graphRetry, graphTimerDisplay;
let graphCurrentQ=0, graphScore=0, graphTimer=0, graphInterval=null;

function startGraphTimer(){
  graphTimer=0;
  graphInterval=setInterval(()=>{graphTimer++; graphTimerDisplay.textContent=`Time: ${graphTimer}s`;},1000);
}
function stopGraphTimer(){ clearInterval(graphInterval); }

function renderGraphQuestion(){
  const q = graphQuestions[graphCurrentQ];
  graphQuizArea.innerHTML = `
    <div class="quiz-question">${q.q}</div>
    <div class="quiz-options">
      ${q.options.map((o,i)=>`<button class="quiz-option" data-index="${i}">${o}</button>`).join("")}
    </div>`;
}

function showGraphResult(){
  graphQuizArea.innerHTML="";
  graphResult.hidden=false;
  graphResultText.innerHTML=`<h4>You scored ${graphScore}/${graphQuestions.length}</h4>`;
  new Chart(document.getElementById("graphResultChart"),{
    type:"doughnut",
    data:{
      labels:["Correct","Wrong"],
      datasets:[{data:[graphScore,graphQuestions.length-graphScore], backgroundColor:["#4CAF50","#FF5252"]}]
    }
  });
}

// ----- DOMContentLoaded -----
document.addEventListener("DOMContentLoaded",()=>{
  svg=document.getElementById("graphSVG");
  logList=document.getElementById("graphLogList");

  document.getElementById("addNodeBtn").addEventListener("click",addNode);
  document.getElementById("addEdgeBtn").addEventListener("click",addEdge);
  document.getElementById("autoGraphBtn").addEventListener("click",autoGraph);
  document.getElementById("resetGraphBtn").addEventListener("click",resetGraph);
  document.getElementById("clearGraphLogs").addEventListener("click",()=>{logList.innerHTML="";});

  // ---- Quiz Elements ----
  graphQuizArea=document.getElementById("graphQuizArea");
  graphStart=document.getElementById("graphStartQuiz");
  graphResult=document.getElementById("graphQuizResult");
  graphResultText=document.getElementById("graphResultText");
  graphRetry=document.getElementById("graphRetryQuiz");
  graphTimerDisplay=document.getElementById("graphQuizTimer");

  // ---- Quiz Events ----
  graphStart.addEventListener("click",()=>{
    graphStart.style.display="none";
    graphResult.hidden=true;
    graphCurrentQ=0; graphScore=0;
    startGraphTimer();
    renderGraphQuestion();
  });

  graphQuizArea.addEventListener("click",(e)=>{
    if(!e.target.classList.contains("quiz-option")) return;
    const selected=parseInt(e.target.dataset.index);
    if(selected===graphQuestions[graphCurrentQ].answer) graphScore++;
    graphCurrentQ++;
    if(graphCurrentQ<graphQuestions.length) renderGraphQuestion();
    else{
      stopGraphTimer();
      showGraphResult();
      graphStart.style.display="block";
    }
  });

  graphRetry.addEventListener("click",()=>{
    graphResult.hidden=true;
    graphStart.click();
  });

  // ---- Explanation Tabs ----
  const tabs=document.querySelectorAll(".explain-tab");
  tabs.forEach(tab=>{
    tab.addEventListener("click",()=>{
      tabs.forEach(t=>t.classList.remove("active"));
      tab.classList.add("active");
      document.querySelectorAll(".explain-section").forEach(s=>s.classList.remove("active"));
      document.getElementById(tab.dataset.section).classList.add("active");
    });
  });
});
