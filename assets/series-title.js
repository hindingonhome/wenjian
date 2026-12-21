// Keep the three lines consistent in page headings, indexes and the study menu.
function seriesTitle(study,number,headingTag='span'){
  const compact=headingTag==='span';
  const title=document.createElement(compact?'span':'div');
  title.className=compact?'series-title compact':'series-title';
  const index=document.createElement('strong');
  index.textContent=number;
  const heading=document.createElement(headingTag);
  heading.textContent=study.name;
  const english=document.createElement('small');
  english.lang='en';
  english.textContent=study.en.replace(/ \([^)]+\)$/,'');
  title.append(index,heading,english);
  return title;
}
