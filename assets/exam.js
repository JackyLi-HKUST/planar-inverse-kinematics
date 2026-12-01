document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const progress = CourseProgress;
  const tr = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const passMark = 4;
  const questions = [...document.querySelectorAll('.exam-question')];
  const answerChoices = questions.map(field => field.querySelector('input[data-answer]'));
  let grade = null, edited = false, generating = false;
  const steps = [
    ['intro','introduction.html','Read and mark the introduction','閱讀導論並標記為已讀'],
    ['playground','index.html#playground','Move the arm or target in the Playground','在互動實驗室移動手臂或目標'],
    ['target','game.html','Hit one target in the timed game','在限時目標挑戰中命中一次'],
    ['inks','ik-plotter.html','Finish all seven IK Plotter missions','完成 IK 畫圖挑戰七關'],
    ['two','guide.html','Read and mark the two-link guide','閱讀雙連桿解說並標記為已讀'],
    ['three','guide-three.html','Read and mark the three-link guide','閱讀三連桿解說並標記為已讀'],
    ['exam','#questions','Pass the exam (4/5)','通過小測驗（4/5）']
  ];

  function updateProgress() {
    const inks = Array.from({length:7}, (_,i) => progress.date('ink-' + i));
    const firstMissing = inks.indexOf(0);
    const dates = steps.map(([key]) => key==='inks' ? (firstMissing<0 ? Math.max(...inks) : 0) : progress.date(key));
    const count=dates.filter(Boolean).length;
    const eligible=count===steps.length;
    $('courseBar').value=count;
    $('courseCount').textContent=tr(count+' of 7 activities complete', '已完成 '+count+' / 7 項活動');
    $('certificateIntro').textContent=eligible
      ? tr('You’ve completed the course. Enter your name below to download your certificate.', '你已完成全部學習活動。請在下方輸入姓名，下載你的證書。')
      : tr('Finish these activities to unlock your personal PDF.', '完成以下活動，即可下載有你名字的 PDF 證書。');
    $('afterPass').hidden=!progress.date('exam');
    $('afterPass').textContent=eligible ? tr('Get my certificate','領取我的證書') : tr('See what remains','查看尚餘活動');
    const items=steps.map(([,href,en,zh],i)=>{
      const li=document.createElement('li');
      const symbol=document.createElement('span');
      symbol.textContent=dates[i]?'✓':'○';
      symbol.setAttribute('aria-hidden','true');
      const link=document.createElement('a');
      link.href=href;
      link.textContent=tr(en,zh);
      if (steps[i][0]==='inks') {
        link.textContent+=' ('+inks.filter(Boolean).length+'/7)';
        if (firstMissing>=0) link.href=href+'#mission-'+(firstMissing+1);
      }
      const state=dates[i]?tr('Complete','已完成'):tr('To do','待完成');
      link.setAttribute('aria-label',link.textContent+' · '+state);
      li.append(symbol,link);
      return li;
    });
    $('courseList').replaceChildren(...items);
    $('certificateForm').hidden=!eligible;
    $('storageNote').textContent=progress.persistent
      ? tr('Progress is saved in this browser. Your name goes only on the downloaded certificate.', '進度儲存在這個瀏覽器，姓名只用於製作下載的證書。')
      : tr('Keep this tab open while you work. This browser is limiting progress storage.', '瀏覽器限制了進度儲存，請在同一分頁完成活動。');
    return eligible ? Math.max(...dates) : 0;
  }
  function renderGrade() {
    questions.forEach((field,i)=>{
      const note=field.querySelector('.answer-note');
      note.hidden=grade===null;
      if (!grade) return;
      note.dataset.correct=String(grade[i]);
      const letter = answerChoices[i].parentElement.querySelector('.choice-letter').textContent;
      note.querySelector('strong').textContent = grade[i]
        ? tr('Correct (' + letter + ').', '答對了（' + letter + '）。')
        : tr('Answer ' + letter + '.', '正確答案是 ' + letter + '。');
    });
    if (!grade) {
      $('examScore').textContent=edited?tr('Answers changed. Check again when ready.','答案已更改，準備好可再次核對。'):'';
      return;
    }
    const score=grade.filter(Boolean).length;
    $('examScore').textContent=score>=passMark
      ? tr('Passed · '+score+' / 5. Your exam is marked complete.', '通過 · '+score+' / 5。小測驗已標記為完成。')
      : tr(score+' / 5. Read the explanations and try again.',score+' / 5。看看各題解釋，再試一次。');
  }
  $('questions').addEventListener('submit', event=>{
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    grade=answerChoices.map(choice => choice.checked);
    if (grade.filter(Boolean).length>=passMark) progress.mark('exam');
    renderGrade();
    updateProgress();
  });
  $('questions').addEventListener('change', ()=>{
    if (grade) { grade=null; edited=true; renderGrade(); }
  });
  $('learnerName').addEventListener('input', ()=> $('learnerName').setCustomValidity(''));
  $('certificateForm').addEventListener('submit', async event=>{
    event.preventDefault();
    const completedAt=updateProgress();
    if (!completedAt || generating) return;
    const input=$('learnerName');
    const name=input.value.trim();
    if (!name) {
      input.setCustomValidity(tr('Enter your name.','請輸入姓名。'));
      input.reportValidity(); return;
    }
    const button=event.currentTarget.querySelector('button');
    generating=button.disabled=true;
    $('downloadStatus').textContent=tr('Preparing your PDF…','正在製作 PDF…');
    try {
      const blob=await window.createCourseCertificate(name, completedAt);
      const url=URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=url; link.download='Math-3900-Completion.pdf';
      document.body.append(link); link.click(); link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      $('downloadStatus').textContent=tr('Your certificate is ready.','你的證書已可下載。');
    } catch {
      $('downloadStatus').textContent=tr('The PDF could not be created. Please try again.','未能產生 PDF，請再試一次。');
    } finally { generating=button.disabled=false; }
  });
  window.addEventListener('languagechange',()=>{
    renderGrade(); updateProgress();
    $('learnerName').setCustomValidity('');
    $('downloadStatus').textContent='';
  });
  window.addEventListener('pageshow',updateProgress);
  window.addEventListener('storage',updateProgress);
  updateProgress();
});
