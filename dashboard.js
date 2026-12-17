/* StudentHub dashboard presentation layer. Existing academic logic stays in app.js. */
(()=>{
  const renderOverview=overview;

  overview=(el,semester)=>{
    renderOverview(el,semester);
    const dashboardAlreadyStyled=Boolean(el.querySelector('.gpa-hero'));

    // Keep the recap factual and let the GPA summary carry the visual focus.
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
      hero.innerHTML=`
      <div class="gpa-hero-copy">
        <p class="eyebrow">${escapeHTML(db.profile.semester||'CURRENT SEMESTER')}</p>
        <h2>Academic snapshot</h2>
        <p class="gpa-hero-caption">Your progress, calculated from recorded grades and credits.</p>
        <div class="gpa-hero-values">
          <div><span>Semester GPA</span><strong>${semester.courses?num(semester.gpa):'—'}</strong><small>${semester.courses} graded course${semester.courses===1?'':'s'}</small></div>
          <div class="gpa-value-divider" aria-hidden="true"></div>
          <div><span>Cumulative GPA</span><strong>${cumulative.credits?num(cumulative.gpa):'—'}</strong><small>${formatCredits(cumulative.credits)} credits counted</small></div>
        </div>
        <div class="gpa-hero-class">${semester.courses?escapeHTML(classificationFor(semester.gpa)):'Add grades to see your classification'}</div>
      </div>
      <div class="gpa-hero-orbit" role="img" aria-label="Semester GPA ${semester.courses?num(semester.gpa):'not available'} out of ${max}">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="gpa-orbit-track" cx="60" cy="60" r="48"/><circle class="gpa-orbit-value" cx="60" cy="60" r="48" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference*(1-ratio)}"/></svg>
        <div><strong>${semester.courses?num(semester.gpa):'—'}</strong><span>of ${max}</span></div>
      </div>
      <div class="gpa-hero-glint" aria-hidden="true"></div>`;

      const insertAfter=el.querySelector('.semester-card')||el.querySelector('.task-strip')||el.querySelector('.page-head');
      insertAfter?.after(hero);
    }

    const currentCourses=db.courses.filter(course=>course.semester===db.profile.semester).slice(0,5);
    const courseList=dashboardAlreadyStyled?null:el.querySelector('.lower-grid > article:first-child .list');
    if(courseList){
      courseList.classList.add('course-accordion-list');
      courseList.innerHTML=currentCourses.length?currentCourses.map(course=>{
        const hasGrade=course.grade!==''&&Number.isFinite(Number(course.grade));
        const gradePercent=hasGrade?Math.max(0,Math.min(100,Number(course.grade)/(db.profile.scale==='4.0'?4:100)*100)):0;
        const attendanceRecords=db.attendance.filter(record=>record.courseId===course.id);
        const attendance=attendanceRecords.length
          ?100*attendanceRecords.filter(record=>record.present).length/attendanceRecords.length
          :null;
        return `<details class="course-accordion">
          <summary class="course-summary">
            <span class="course-dot">${escapeHTML(abbr(course.code))}</span>
            <span class="list-info"><strong>${escapeHTML(course.name)}</strong><small>${escapeHTML(course.code)} · ${formatCredits(course.credits)} credits</small></span>
            <span class="course-summary-grade">${hasGrade?gradeLabel(course.grade):'—'}<small>${hasGrade?'grade':'not graded'}</small></span>
            <span class="course-chevron" aria-hidden="true">⌄</span>
          </summary>
          <div class="course-details">
            <div class="course-detail-grid">
              <div><span>Semester</span><strong>${escapeHTML(course.semester)}</strong></div>
              <div><span>Level</span><strong>${escapeHTML(course.level||db.profile.level||'Level not set')}</strong></div>
              <div><span>Attendance</span><strong>${attendance===null?'Not logged':num(attendance,0)+'%'}</strong></div>
            </div>
            <div class="course-grade-progress" role="progressbar" aria-label="${escapeHTML(course.code)} grade progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${gradePercent}"><span style="width:${gradePercent}%"></span></div>
            <div class="course-detail-actions">
              <button class="btn btn-secondary btn-sm" data-edit-course="${course.id}">${icon('edit',13)} Edit course</button>
              <button class="btn btn-quiet btn-sm" data-course-att="${course.id}">${icon('checkcircle',13)} Log attendance</button>
            </div>
          </div>
        </details>`
      }).join(''):`<div class="empty">${icon('book')}<strong>No courses this semester</strong>Add courses to see your academic progress here.</div>`;
      const courseHeading=courseList.previousElementSibling?.querySelector('.card-head p');
      if(courseHeading)courseHeading.textContent='Expand a course for grades and attendance';
    }

    el.querySelector('.chart-line')?.setAttribute('pathLength','1');
    el.querySelectorAll('[data-edit-course]').forEach(button=>button.onclick=()=>courseModal(db.courses.find(course=>course.id===button.dataset.editCourse)));
    el.querySelectorAll('[data-course-att]').forEach(button=>button.onclick=()=>attendanceModal(button.dataset.courseAtt));

    if(el.querySelector('.dashboard-fabs'))return;
    const quickActions=document.createElement('div');
    quickActions.className='dashboard-fabs';
    quickActions.setAttribute('role','group');
    quickActions.setAttribute('aria-label','Quick add');
    quickActions.innerHTML=`<button class="fab fab-primary" type="button" data-fab="course" aria-label="Add course" title="Add course">${icon('plus',19)}<span>Add course</span></button><button class="fab" type="button" data-fab="task" aria-label="Add task" title="Add task">${icon('checkcircle',18)}<span>Add task</span></button>`;
    el.append(quickActions);
    quickActions.querySelector('[data-fab="course"]').onclick=()=>courseModal();
    quickActions.querySelector('[data-fab="task"]').onclick=()=>taskModal();
  };

  const attachPathLength=lineChart;
  lineChart=()=>attachPathLength().replace('class="chart-line" d=','class="chart-line" pathLength="1" d=');
  setTimeout(()=>{if(db)render()},0);
})();
