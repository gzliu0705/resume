"use strict";
// Source Markdown, companion HTML, and exercise READMEs first appear in 1773f2c.
// No earlier writing dates are recorded in those files.
const firstStudySourceDate="2026-12-11";
const studyArchiveTopics={
 "study-data-basics":"data-foundations", "study-forecasting":"data-foundations",
 "study-bayes":"statistical-inference", "study-ab-testing":"statistical-inference",
 "study-intervals":"statistical-inference", "study-partial-pooling":"statistical-inference",
 "study-lab":"applied-data-science", "study-python":"applied-data-science",
 "study-pickup":"applied-data-science", "study-solar":"applied-data-science", "study-theatre":"applied-data-science"
};
const studyNotes=[...studyFoundations,...studyInference,...studyPractice].map(note=>({
 date:firstStudySourceDate, topic:studyArchiveTopics[note.id], ...note
}));
