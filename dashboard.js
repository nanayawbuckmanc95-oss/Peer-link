/* StudentHub dashboard presentation layer. Existing academic logic stays in app.js. */
(()=>{
  const renderOverview=overview;
  overview=(el,semester)=>{
    renderOverview(el,semester);
    const dashboardAlreadyStyled=Boolean(el.querySelector('.gpa-hero'));
    el.querySelector('.motivation-card')?.remove();
    if(!dashboardAlreadyStyled)el.querySelectorAll('.stats .stat:nth-child(-n+2)').forEach(card=>card.remove());
    const cumulative=cumulativeSummary();
    const max=db.profile.scale==='4.0'?4:100;
    const ratio=semester.courses?Math.max(0,Math.min(1,Number(semester.gpa)/max)):0;
    const circumference=2*Math.PI*48;
    if(!dashboardAlreadyStyled){
      const hero=document.createElement('section');
      hero.className='gpa-hero';
      hero.setAttribute('aria-label','Semester GPA summary');
      hero.innerHTML=
        '<div class="gpa-hero-copy"><p class="eyebrow">'+escapeHTML(db.profile.semester||'CURRENT SEMESTER')+'</p>'+
        '<h2>Academic snapshot</h2><p class="gpa-hero-caption">Your progress, calculated from recorded grades and credits.</p>'+
        '<div class="gpa-hero-values"><div><span>Semester GPA</span><strong>'+(semester.courses?num(semester.gpa):'—')+'</strong><small>'+semester.courses+' graded course'+(semester.courses===1?'':'s')+'</small></div>'+
        '<div class="gpa-value-divider" aria-hidden="true"></div><div><span>Cumulative GPA</span><strong>'+(cumulative.credits?num(cumulative.gpa):'—')+'</strong><small>'+formatCredits(cumulative.credits)+' credits counted</small></div></div>'+
        '<div class="gpa-hero-class">'+(semester.courses?escapeHTML(classificationFor(semester.gpa)):'Add grades to see your classification')+'</div></div>'+
        '<div class="gpa-hero-orbit" role="img" aria-label="Semester GPA '+(semester.courses?num(semester.gpa):'not available')+' out of '+max+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="gpa-orbit-track" cx="60" cy="60" r="48"/><circle class="gpa-orbit-value" cx="60" cy="60" r="48" stroke-dasharray="'+circumference+'" stroke-dashoffset="'+(circumference*(1-ratio))+'"/></svg><div><strong>'+(semester.courses?num(semester.gpa):'—')+'</strong><span>of '+max+'</span></div></div><div class="gpa-hero-glint" aria-hidden="true"></div>';
      const anchor=el.querySelector('.semester-card')||el.querySelector('.task-strip')||el.querySelector('.page-head');
      anchor?.after(hero);
    }
    const current=db.courses.filter(c=>c.semester===db.profile.semester).slice(0,5);
    const list=dashboardAlreadyStyled?null:el.querySelector('.lower-grid > article:first-child .list');
    if(list){
      list.classList.add('course-accordion-list');
      list.innerHTML=current.length?current.map(c=>{
        const graded=c.grade!==''&&Number.isFinite(Number(c.grade));
        const percent=graded?Math.max(0,Math.min(100,Number(c.grade)/(db.profile.scale==='4.0'?4:100)*100)):0;
        const logs=db.attendance.filter(a=>a.courseId===c.id);
        const attendance=logs.length?100*logs.filter(a=>a.present).length/logs.length:null;
        return '<details class="course-accordion"><summary class="course-summary"><span class="course-dot">'+escapeHTML(abbr(c.code))+'</span><span class="list-info"><strong>'+escapeHTML(c.name)+'</strong><small>'+escapeHTML(c.code)+' · '+formatCredits(c.credits)+' credits</small></span><span class="course-summary-grade">'+(graded?gradeLabel(c.grade):'—')+'<small>'+(graded?'grade':'not graded')+'</small></span><span class="course-chevron" aria-hidden="true">⌄</span></summary><div class="course-details"><div class="course-detail-grid"><div><span>Semester</span><strong>'+escapeHTML(c.semester)+'</strong></div><div><span>Level</span><strong>'+escapeHTML(c.level||db.profile.level||'Level not set')+'</strong></div><div><span>Attendance</span><strong>'+(attendance===null?'Not logged':num(attendance,0)+'%')+'</strong></div></div><div class="course-grade-progress" role="progressbar" aria-label="'+escapeHTML(c.code)+' grade progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><span style="width:'+percent+'%"></span></div><div class="course-detail-actions"><button class="btn btn-secondary btn-sm" data-edit-course="'+c.id+'">'+icon('edit',13)+' Edit course</button><button class="btn btn-quiet btn-sm" data-course-att="'+c.id+'">'+icon('checkcircle',13)+' Log attendance</button></div></div></details>'
      }).join(''):'<div class="empty"><strong>No courses this semester</strong>Add courses to see your academic progress here.</div>';
      const heading=list.previousElementSibling?.querySelector('.card-head p');
      if(heading)heading.textContent='Expand a course for grades and attendance';
    }
    el.querySelector('.chart-line')?.setAttribute('pathLength','1');
    el.querySelectorAll('[data-edit-course]').forEach(b=>b.onclick=()=>courseModal(db.courses.find(c=>c.id===b.dataset.editCourse)));
    el.querySelectorAll('[data-course-att]').forEach(b=>b.onclick=()=>attendanceModal(b.dataset.courseAtt));
    if(el.querySelector('.dashboard-fabs'))return;
    const fab=document.createElement('div');fab.className='dashboard-fabs';fab.setAttribute('role','group');fab.setAttribute('aria-label','Quick add');
    fab.innerHTML='<button class="fab fab-primary" type="button" aria-label="Add course">'+icon('plus',19)+'<span>Add course</span></button><button class="fab" type="button" aria-label="Add task">'+icon('checkcircle',18)+'<span>Add task</span></button>';
    el.append(fab);fab.children[0].onclick=()=>courseModal();fab.children[1].onclick=()=>taskModal();
  };
  const oldLine=lineChart;
  lineChart=()=>oldLine().replace('class="chart-line" d=','class="chart-line" pathLength="1" d=');
  setTimeout(()=>{if(db)render()},0);
})();
