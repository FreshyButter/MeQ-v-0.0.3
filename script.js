let current=0,total=0,shuffled=[],timer=180,timerInterval=null;

// คำแปลระดับความยากเป็นภาษาไทยสำหรับข้อความแจ้งเตือน
const difficultyNames = {
    'easy': 'ง่าย',
    'medium': 'ปานกลาง',
    'hard': 'ยาก',
    'mixed': 'สุ่ม (ทั้งหมด)'
};

// โจทย์เฉพาะ "คณิตศาสตร์"
const questionSets={
  easy:[
    {q:"MeQimages/math/easy/q1.png",a:"MeQimages/math/easy/a1.png"},
    {q:"MeQimages/math/easy/q2.png",a:"MeQimages/math/easy/a2.png"},
    {q:"MeQimages/math/easy/q3.png",a:"MeQimages/math/easy/a3.png"},
    {q:"MeQimages/math/easy/q4.png",a:"MeQimages/math/easy/a4.png"},
    {q:"MeQimages/math/easy/q5.png",a:"MeQimages/math/easy/a5.png"}
  ],
  medium:[
    {q:"MeQimages/math/medium/q1.png",a:"MeQimages/math/medium/a1.png"},
    {q:"MeQimages/math/medium/q2.png",a:"MeQimages/math/medium/a2.png"},
    {q:"MeQimages/math/medium/q3.png",a:"MeQimages/math/medium/a3.png"},
    {q:"MeQimages/math/medium/q4.png",a:"MeQimages/math/medium/a4.png"}
  ],
  hard:[
    {q:"MeQimages/math/hard/q1.png",a:"MeQimages/math/hard/a1.png"},
    {q:"MeQimages/math/hard/q2.png",a:"MeQimages/math/hard/a2.png"},
    {q:"MeQimages/math/hard/q3.png",a:"MeQimages/math/hard/a3.png"}
  ]
};


function hideAll(){
  document.getElementById('mainMenu').style.display='none';
  document.getElementById('creditsPage').style.display='none';
  document.getElementById('gameMenuPage').style.display='none';
  document.getElementById('gamePage').style.display='none';
}

function backToMenu(){
  hideAll(); 
  document.getElementById('mainMenu').style.display='block'; 
  clearInterval(timerInterval);
}

function showCreditsPage(){
  hideAll(); 
  document.getElementById('creditsPage').style.display='block';
}

// ฟังก์ชันสำหรับอัปเดตค่า Max ของจำนวนคำถาม และแสดงข้อความ Error
function updateMaxQuestions(){
  const difficulty = document.getElementById('difficulty').value;
  const numInput = document.getElementById('numQuestions');
  const errorMsg = document.getElementById('errorMsg');
  
  let maxQuestions = 0;
  
  // 1. คำนวณจำนวนโจทย์สูงสุด
  if (difficulty === 'mixed') {
    maxQuestions = questionSets.easy.length + questionSets.medium.length + questionSets.hard.length;
  } else {
    maxQuestions = questionSets[difficulty].length;
  }
  
  // 2. กำหนดค่า max และ min ให้กับช่อง input
  numInput.setAttribute('max', maxQuestions);
  numInput.setAttribute('min', 1);

  const currentValue = parseInt(numInput.value);
  
  // 3. ตรวจสอบและแสดงข้อความผิดพลาด
  if (currentValue > maxQuestions) {
      const levelName = difficultyNames[difficulty] || difficulty;
      // ใช้แท็ก <b> เพื่อเน้นคำโดยไม่มีดอกจัน
      const errorMessage = `ไม่สามารถทำตามคำร้องของคุณได้เนื่องจาก โจทย์ในระดับ <b>${levelName}</b> มีเพียงแค่ <b>${maxQuestions}</b> ข้อในตอนนี้`;
      errorMsg.innerHTML = errorMessage;
  } else if (currentValue < 1 || isNaN(currentValue)) {
      errorMsg.innerHTML = 'จำนวนคำถามต้องมีอย่างน้อย 1 ข้อ';
  } else {
      // ไม่มีข้อผิดพลาด, ล้างข้อความ
      errorMsg.innerHTML = '';
  }
}

function showGameMenu(){
  hideAll(); 
  document.getElementById('gameMenuPage').style.display='block';
  // กำหนดค่า MaxQuestions และตรวจสอบ Error ครั้งแรกเมื่อเปิดเมนูเกม
  updateMaxQuestions(); 
}

function shuffle(array){
  for(let i=array.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [array[i],array[j]]=[array[j],array[i]];
  }
  return array;
}

function startTimer(){
  clearInterval(timerInterval);
  timer=180;
  updateTimerDisplay();
  timerInterval=setInterval(()=>{
    timer--;
    updateTimerDisplay();
    if(timer<=0){
      clearInterval(timerInterval);
      alert("⏰ หมดเวลา!");
      showAnswer(true);
    }
  },1000);
}

function updateTimerDisplay(){
  let minutes=Math.floor(timer/60);
  let seconds=timer%60;
  document.getElementById('timer').textContent=`เวลา: ${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
}

function showGamePage(){
  
  const numInput = document.getElementById('numQuestions');
  const difficulty = document.getElementById('difficulty').value;
  let pool = [];

  // Recalculate max/pool for final check
  if(difficulty==='mixed'){
    pool=[...questionSets.easy,...questionSets.medium,...questionSets.hard];
  } else {
    pool=questionSets[difficulty];
  }
  let maxQuestions = pool.length;
  let selectedNum = parseInt(numInput.value);

  // ตรวจสอบขั้นสุดท้ายก่อนเริ่มเกม
  if (selectedNum > maxQuestions || selectedNum < 1 || isNaN(selectedNum)) {
      const levelName = difficultyNames[difficulty] || difficulty;
      alert(`⚠️ กรุณาเลือกจำนวนคำถามที่ถูกต้อง: โจทย์ในระดับ "${levelName}" มีเพียง ${maxQuestions} ข้อ`);
      updateMaxQuestions(); 
      return; 
  }
  
  // ถ้าผ่านการตรวจสอบ
  hideAll();
  document.getElementById('gamePage').style.display='block';
  total = selectedNum;
  
  shuffled=shuffle(pool).slice(0,total);
  current=0;
  nextQuestion();
}

function nextQuestion(){
  if(current>=total){
    clearInterval(timerInterval); 
    alert(`🎉 จบเกม!`);
    backToMenu();
    return;
  }
  const q=shuffled[current];
  document.getElementById('questionImg').src=q.q;
  document.getElementById('question').style.display='block';
  document.getElementById('answer').style.display='none';
  document.getElementById('showAnswerBtn').style.display='inline-block';
  document.getElementById('nextBtn').style.display='none';
  document.getElementById('progress').textContent=`ข้อที่ ${current+1}/${total}`;
  startTimer();
}

function showAnswer(fromTimer=false){
  const q=shuffled[current];
  document.getElementById('answerImg').src=q.a;
  document.getElementById('question').style.display='none';
  document.getElementById('answer').style.display='block';
  document.getElementById('showAnswerBtn').style.display='none';
  document.getElementById('nextBtn').style.display='inline-block';
  clearInterval(timerInterval);
  if(!fromTimer) current++;
}